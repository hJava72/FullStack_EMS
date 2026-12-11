import Employee from "../models/Employee.js";
import Attendance from "../models/Attendance.js";

// Clock In / Clock Out for employees
// POST /api/attendance

export const clockInOut = async (req, res) => {
    try {
        const session = req.session;

        // Get employee
        const employee = await Employee.findOne({
            userId: session.userId
        });

        if (!employee) {
            return res.status(404).json({
                error: "Employee not found"
            });
        }

        // Check employee status
        if (employee.isDeleted || employee.employeeStatus === "INACTIVE") {
            return res.status(403).json({
                error: "Your account is deactivated, you cannot clock in/out."
            });
        }

        // Current date and time
        const now = new Date();

        // Set date to midnight
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);

        // Find today's attendance
        const existing = await Attendance.findOne({
            employeeId: employee._id,
            date: today
        });

        // =================================
        // CHECK IN
        // =================================

        if (!existing) {

            // Late threshold: 09:00 AM
            const isLate = now.getHours() >= 9;

            const attendance = await Attendance.create({
                employeeId: employee._id,
                date: today,
                checkin: now,
                status: isLate ? "LATE" : "PRESENT"
            });

            return res.json({
                success: true,
                type: "CHECK_IN",
                data: attendance
            });
        }

        // =================================
        // CHECK OUT
        // =================================

        else if (!existing.checkout) {

            const checkInTime = new Date(existing.checkin).getTime();

            const diffMs = now.getTime() - checkInTime;

            // Convert milliseconds to hours
            const diffHours = diffMs / (1000 * 60 * 60);

            if (diffHours < 0) {
                return res.status(400).json({
                    error: "Invalid check-out time"
                });
            }

            const workingHours = parseFloat(
                diffHours.toFixed(2)
            );

            // Calculate day type
            let dayType;

            if (workingHours >= 8) {
                dayType = "Full Day";
            }
            else if (workingHours >= 6) {
                dayType = "Three Quarter Day";
            }
            else if (workingHours >= 4) {
                dayType = "Half Day";
            }
            else {
                dayType = "Quarter Day";
            }

            // Save check-out
            existing.checkout = now;
            existing.workingHours = workingHours;
            existing.dayType = dayType;

            await existing.save();

            return res.json({
                success: true,
                type: "CHECK_OUT",
                data: existing
            });
        }

        // =================================
        // ALREADY CHECKED OUT
        // =================================

        else {
            return res.status(400).json({
                error: "You have already checked out for today."
            });
        }

    } catch (error) {
        console.error("Clock In/Out error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
};

//Get attendance for employees
//GET /api/attendance
export const getAttendance = async (req,res) => {
    try {
         const session = req.session;
         const employee = await Employee.findOne({ userId: session.userId });
         if (!employee) return res.status(404).json({ error: "Employee not found" });

         const limit = parseInt(req.query.limit) || 30; // Default limit to 30 if not provided
         const history = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 }).limit(limit);
         return res.json({ data: history, employee : {isDeleted: employee.isDeleted}});
    } catch (error) {
         return res.status(500).json({ error: "Failed to fetch attendance records" });
    }

}