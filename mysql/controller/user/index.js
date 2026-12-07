const prisma = require('../../utils/prismaClient');
const { toPrismaEnum, fromPrismaEnum } = require('../../utils/enumMap');
const { toDate } = require('../../utils/dateHelper');
const { genbcryptPass, sendErrorResponse, sendSuccessResponse } = require('../../../utils/common');
const { sendEmail } = require('../../../utils/emailService');
const empHTMLText = require('../../../utils/htmlText/empHtmlText');

// Generate next sequential employee ID (EMP0001, EMP0002, ...)
const generateSequentialEmpId = async () => {
    const users = await prisma.user.findMany({ select: { empId: true } });
    let maxNum = 0;
    for (const u of users) {
        const match = /^EMP(\d+)$/i.exec(u.empId || '');
        if (match) {
            const num = parseInt(match[1], 10);
            if (!Number.isNaN(num) && num > maxNum) {
                maxNum = num;
            }
        }
    }
    let nextNum = maxNum + 1;
    let candidate = `EMP${String(nextNum).padStart(4, '0')}`;
    while (await prisma.user.findUnique({ where: { empId: candidate } })) {
        nextNum += 1;
        candidate = `EMP${String(nextNum).padStart(4, '0')}`;
    }
    return candidate;
};

const toUserResponse = (user) => user ? { ...user, worktype: fromPrismaEnum('workType', user.worktype) } : user;

exports.getNextEmpId = async (req, res) => {
    try {
        const empId = await generateSequentialEmpId();
        return sendSuccessResponse(res, 200, 'Next Employee ID generated', { empId });
    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.addUser = async (req, res) => {
    const { empId: requestedEmpId, firstName, lastName, email, gender, role, worktype, mobile, shift, status, dateofjoining, employeeType, currentEmpId } = req.body;
    try {
        if (!firstName || !lastName || !email || !gender || !role || !worktype || !mobile || !status || !currentEmpId) {
            return sendErrorResponse(res, 401, "All fields are required");
        }

        const mobileStr = mobile.toString();
        const manualEmpId = requestedEmpId ? String(requestedEmpId).trim() : '';

        const [checkEmail, checkMobile, checkCurrentEmpId, checkEmpId] = await Promise.all([
            prisma.user.findUnique({ where: { email } }),
            prisma.user.findUnique({ where: { mobile: mobileStr } }),
            prisma.user.findUnique({ where: { currentEmpId } }),
            manualEmpId ? prisma.user.findUnique({ where: { empId: manualEmpId } }) : Promise.resolve(null)
        ]);

        if (checkEmpId) {
            return sendErrorResponse(res, 401, "An account with this Employee ID already exists");
        }
        if (checkEmail) {
            return sendErrorResponse(res, 401, "An account with this email already exists");
        }
        if (checkMobile) {
            return sendErrorResponse(res, 401, "An account with this mobile number already exists");
        }
        if (checkCurrentEmpId) {
            return sendErrorResponse(res, 401, "An account with this Current Employee ID already exists");
        }

        const hashedPassword = await genbcryptPass(mobileStr);
        const empId = manualEmpId || await generateSequentialEmpId();

        await prisma.user.create({
            data: {
                firstName,
                lastName,
                email,
                empId,
                currentEmpId,
                gender,
                role,
                worktype: toPrismaEnum('workType', worktype),
                mobile: mobileStr,
                password: hashedPassword,
                shift: shift || null,
                closedDate: null,
                status: status?.toLowerCase() == 'active' ? true : false,
                dateOfJoining: toDate(dateofjoining),
                employeeType: employeeType || null
            }
        });

        // Matches the original: the welcome email is composed but not sent on add, only on edit
        const { subject, html } = await empHTMLText(`${firstName} ${lastName}`, empId, mobile)
        await sendEmail([email], subject, html)

        return sendSuccessResponse(res, 201, 'User added successfully', { empId });

    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.editUser = async (req, res) => {
    // The original also accepted a Mongo _id as an alternate lookup key. empId is the primary
    // key here and the only identifier that still makes sense, so lookup is by empId only.
    const { empId, firstName, lastName, email, gender, role, mobile, shift, status, dateofjoining, dateOfJoining, worktype, employeeType, currentEmpId } = req.body;

    try {
        const user = await prisma.user.findUnique({ where: { empId } });
        if (!user) {
            return sendErrorResponse(res, 404, "User not found");
        }

        const mobileStr = mobile != null ? mobile.toString() : null;
        let nextStatus = user.status;
        if (status !== undefined && status !== null && status !== '') {
            if (typeof status === 'boolean') {
                nextStatus = status;
            } else {
                const normalizedStatus = String(status).toLowerCase();
                nextStatus = normalizedStatus === 'active' || normalizedStatus === 'true';
            }
        }
        const joiningDateInput = dateofjoining || dateOfJoining;

        const updated = await prisma.user.update({
            where: { empId },
            data: {
                firstName: firstName || user.firstName,
                lastName: lastName || user.lastName,
                email: email || user.email,
                gender: gender || user.gender,
                role: role || user.role,
                worktype: worktype ? toPrismaEnum('workType', worktype) : user.worktype,
                mobile: mobileStr || user.mobile,
                currentEmpId: currentEmpId || user.currentEmpId,
                shift: shift || user.shift,
                status: nextStatus,
                dateOfJoining: joiningDateInput ? toDate(joiningDateInput) : user.dateOfJoining,
                employeeType: employeeType !== undefined ? (employeeType || null) : user.employeeType
            }
        });

        try {
            const { subject, html } = await empHTMLText(`${firstName || user.firstName} ${lastName || user.lastName}`, empId, mobileStr || user.mobile);
            await sendEmail([updated.email], subject, html);
        } catch (mailError) {
            console.error('Error sending user update email:', mailError);
        }

        return sendSuccessResponse(res, 200, 'User updated successfully');
    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.deleteUser = async (req, res) => {
    const { empId } = req.query;
    try {
        const user = await prisma.user.findUnique({ where: { empId } });
        if (!user) {
            return sendErrorResponse(res, 401, "User not found");
        }

        await prisma.user.delete({ where: { empId } });

        return sendSuccessResponse(res, 200, 'User deleted successfully');
    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.getUser = async (req, res) => {
    const { empId } = req.query;

    try {
        const user = await prisma.user.findUnique({ where: { empId } });
        if (!user) {
            return sendErrorResponse(res, 401, "User not found");
        }

        return sendSuccessResponse(res, 200, 'User retrieved successfully', toUserResponse(user));
    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            orderBy: [
                { dateOfJoining: 'desc' },
                { createdAt: 'desc' }
            ]
        });
        return sendSuccessResponse(res, 200, 'Users retrieved successfully', users.map(toUserResponse));
    } catch (error) {
        console.log(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};

exports.closeAccount = async (req, res) => {
    try {
        const { empId } = req.query;

        const user = await prisma.user.findUnique({ where: { empId } });

        if (!user) {
            return sendErrorResponse(res, 404, "User not found");
        }

        // If the account is currently active, block closing it until assigned assets are returned
        // (same rule added to the Mongo-backed controller alongside the Asset module).
        if (user.status) {
            const activeAssets = await prisma.asset.findMany({ where: { currentAssigneeEmpId: empId, status: 'Assigned' } });
            if (activeAssets.length > 0) {
                return sendErrorResponse(res, 400, "Employee still has assets assigned, return them before closing the account", activeAssets);
            }
        }

        const newStatus = !user.status;

        await prisma.user.update({
            where: { empId },
            data: {
                status: newStatus,
                closedDate: newStatus ? new Date() : null
            }
        });

        return sendSuccessResponse(res, 200, "User's account closed successfully");

    } catch (error) {
        console.error(error);
        return sendErrorResponse(res, 500, "Something went wrong", error);
    }
};
