import mongoose from "mongoose";

const leaveApplicationSchema = new mongoose.Schema({
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",required: true},
            type: {
                type: {String,
                enum: ["SICK", "CASUAL", "ANNUAL"], Required: true},
            startDate: { type: Date, required: true },
            endDate: { type: Date, required: true },      
            Reason: { type: String, required: true },
            status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },        
},{ timestamps:true})

const LeaveApplication = mongoose.models.LeaveApplication || mongoose.model("LeaveApplication", leaveApplicationSchema);

export default LeaveApplication;