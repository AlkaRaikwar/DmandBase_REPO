import {Activity} from "../models/index.js";
import {applyIntentEvent} from "../services/intentScoring.js";
import {asyncHandler} from "../middleware/asyncHandler.js";
export const createActivity=asyncHandler(async(req,res)=>{
 const {eventId,eventType,page,sessionId,visitorId,company,metadata}=req.body;
 if(!eventType||!page||!sessionId)return res.status(400).json({message:"eventType, page and sessionId are required"});
 if(eventId&&await Activity.exists({eventId}))return res.status(200).json({message:"Duplicate event ignored"});
 try{
  const activity=await Activity.create({eventId,eventType,page,sessionId,visitorId,company,metadata});
  if(company)await applyIntentEvent(company,eventType);
  return res.status(201).json(activity);
 }catch(error){
  if(error.code===11000)return res.status(200).json({message:"Duplicate event ignored"});
  throw error;
 }
});