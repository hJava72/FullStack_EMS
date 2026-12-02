

//Login for employee and admin
//POST /api/auth/login

import { User } from "lucide-react";
import User from "../models/Users.js";
import bcrypt, { hash } from "bcrypt"
import jwt from "jsonwebtoken"

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */

export const login = async (req,res) => {
    try {
         const {email,password,role_type}= req.body;

         if (!email || !password) {
            return res.status(400).json({error : "Email and password are required"})
         }

         const user = await User.findOne({email})
         if (!user){
            return res.status(401).json({error: "Invalid Credentials"});
         }
         
         if (role_type="admin" && user.role !=="ADMIN"){
            return res.status(401).json({error: "Not authorize as admin"});
         }

         if (role_type="employee" && user.role !=="EMPLOYEE"){
            return res.status(401).json({error: "Not authorize as employee"});
         }

         const isValid = await bcrypt.compare(password,user.password)
         if (!isValid){
            return res.status(401).json({error:"Invalid Credentials"});
         }

         const payload = {
            userId : user._id.toString(),
            role : user.role,
            email : user.email,
         }

         const token = jwt.sign(payload,process.env.JWT_SECRET,{expiresIn :"7d"});

         return res.json({user : payload,token});

    } catch (error) {

      console.error("Login error :",error);
        
    }
}

// Get session for employee and admin
// GET /api/auth/session
export const session = (req,res)=>{
   const session = req.session;
   return res.json({user:session})
}

//Change password for employee and admin
//POST /api/auth/change-password
export const changePassword = async (req,res) => {
   try {
       const session = req.session;
       const  {currentPassword,newPassword} = req.body;
       if (!currentPassword || !newPassword){
         return res.status(400).json({error:"Both passwords are required"});
       }
       const user = await User.findById(session.userId)
       if (!user) return res.status(404).json({error : "User not found"});
       const isValid = await bcrypt.compare(currentPassword,user.password);
       if (!isValid) return res.status(400).json({error:"Current Password is incorrect"});
       const hashed =   await bcrypt.hash(newPassword,10);
       await User.findByIdAndUpdate(session.userId,{password:hash})
       return res.json({success : true});
   } catch (error) {
      return res.status(500).json({ error: "Failure to change password" });
   }
}