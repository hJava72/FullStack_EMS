import {changePassword,login,session} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { Router } from "express";

const authRouter = Router();

authRouter.post("/login",login)
authRouter.get("/session",protect,session)
authRouter.post("/change-password",protect,changePassword)

export default authRouter;