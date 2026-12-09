import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

const publicUser = user => ({ id:user.id, name:user.name, email:user.email, role:user.role });

export async function register(req,res) {
  const {name,email,password}=req.body;
  if(!name||!email||!password) return res.status(400).json({message:"name, email and password are required"});
  if(typeof password!=="string"||password.length<8) return res.status(400).json({message:"Password must be at least 8 characters"});
  if(await User.exists({email:email.toLowerCase()})) return res.status(409).json({message:"Email already registered"});
  // Public registration is only the one-time bootstrap for the first Admin.
  if(await User.exists({})) return res.status(403).json({message:"Public registration is closed. Ask an Admin to create your account."});
  const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:"Admin"});
  return res.status(201).json({user:publicUser(user)});
}

export async function createUser(req,res) {
  const {name,email,password,role}=req.body;
  const roles=["Admin","Sales Manager","Sales Representative","Marketing Manager"];
  if(!name||!email||!password||!role) return res.status(400).json({message:"name, email, password and role are required"});
  if(!roles.includes(role)) return res.status(400).json({message:"Invalid role"});
  if(typeof password!=="string"||password.length<8) return res.status(400).json({message:"Password must be at least 8 characters"});
  if(await User.exists({email:email.toLowerCase()})) return res.status(409).json({message:"Email already registered"});
  const user=await User.create({name,email,password:await bcrypt.hash(password,12),role});
  return res.status(201).json({user:publicUser(user)});
}

export async function login(req,res) {
  const {email,password}=req.body;
  if(!email||!password) return res.status(400).json({message:"Email and password are required"});
  const user=await User.findOne({email:email.toLowerCase()}).select("+password");
  if(!user||!user.isActive||!(await bcrypt.compare(password,user.password))) return res.status(401).json({message:"Invalid email or password"});
  if(!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  const token=jwt.sign({sub:user.id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"1d"});
  return res.json({token,user:publicUser(user)});
}
export async function me(req,res){res.json({user:req.user});}