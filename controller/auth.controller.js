import userModel from "../models/user.model.js"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function registerUser(req, res){

    const {fullName, email, password} = req.body;

    const isAlreadyUser = await userModel.findOne({
        email
    })

    if(isAlreadyUser){
        return res.status(400).json({
            msg:"User already exists"
        })
    }

    const hashedPass=await bcrypt.hash(password,10);

    const user=await userModel.create({
        fullName,
        email,
        password:hashedPass
    })

    const token = jwt.sign({
        id:user._id,
    },process.env.JWT_SECRET)

    res.cookie("token",token);

    res.status(201).json({
        msg:"User resgistered successfully",
        user:{
            _id: user._id,
            email:user.email,
            fullName:user.fullName
        }
    })

    console.log(user,token)
    

}

export async function logoutUser(req,res){
    res.clearCookie("token");
    res.status(200).json({
        msg:"User logged out successfully"
    });
}

export async function loginUser(req,res){
   
    const { email, password}=req.body;

    const user = await userModel.findOne({
        email
    })

    if(!user){
       return res.status(400).json({
            msg:"Invalid email and password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if(!isPasswordValid){
        return res.status(400).json({
            msg:"Invalid email and password"
        })
    }

    const token = jwt.sign({
        id:user._id,
    },process.env.JWT_SECRET)

    res.cookie("token",token);

    res.status(200).json({
        msg:"User Logged in Successfully",
        user:{
            _id:user._id,
            email:user.email,
            fullName:user.fullName
        }
    })

}




