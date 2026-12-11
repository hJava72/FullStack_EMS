import {protect} from "../middleware/auth.js";
import { clockInOut, getAttendance } from "../controllers/AttendanceController.js";
import { Router } from "express";

const attendanceRoutes = Router();

attendanceRoutes.post("/",protect, clockInOut);
attendanceRoutes.get("/",protect,getAttendance);

export default attendanceRoutes;