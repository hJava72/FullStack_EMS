import Employee from "../models/Employee.js";

//Clock In/Out for employees
//POST /api/attendance

export const clockInOut = async (req,res) => {
    try {
         const session = req.session;
         const employee = await Employee.findOne({ userId: session.userId });
         if (!employee) return res.status(404).json({ error: "Employee not found" });
        
        if(employee.isDeleted)
            return res.status(403).json({ error: "Your account is deactivated, you cannot clock in/out.", });
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set time to midnight for comparison

        const existing  = await Attendance.findOne({ employeeId: employee._id, date: today, });
        
        if (!existing) {
            const isLate = today.getHours() >= 9 && today.getMinutes() > 0; // Assuming 9 AM is the late threshold
            const attendance = await Attendance.create({
                employeeId: employee._id,
                date: today,
                checkin : now,
                status: isLate ? "LATE" : "PRESENT"})
                
                return res.json({ success: true, type:"CHECK_IN", data : attendance });
        } else if (existing && !existing.checkout) {
            const checkInTime = new Date(existing.checkin).getTime();
            const diffMs = now.getTime() - checkInTime;
            const diffHours = diffMs / (1000 * 60 * 60); // Convert milliseconds to hours

            existing.checkout = now;
           //Calculate working hours and day type
            const workingHours = parseFloat(diffHours.toFixed(2));
            let dayType = "Half day";
            if (workingHours >= 8) dayType = "Full Day";
            else if (workingHours >= 6) dayType = "Three Quarter Day";
            else if (workingHours >= 4) dayType = "Half day";
            else if dayType = "Quarter Day";

            existing.workingHours = workingHours;
            existing.dayType = dayType;

            await existing.save();
            return res.json({ success: true, type:"CHECK_OUT", data : existing });
        } else {
            return res.status(400).json({ error: "You have already checked out for today." });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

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