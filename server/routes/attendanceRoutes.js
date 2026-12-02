import {protect} from "../middleware/authMiddleware.js";
import { clockInOut, getAttendance } from "../controllers/AttendanceController.js";


const attendanceRoutes = Router();

attendanceRoutes.post("/",protect, clockInOut);
attendanceRoutes.get("/",protect,getAttendance);

export default attendanceRoutes;