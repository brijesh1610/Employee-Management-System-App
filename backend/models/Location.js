import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
    {
        employee:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Employee",
            required:true,
            unique:true,
        },
        latitude:{
            type:Number,
            required:true,
            min:-90,
            max:90
        },
        longitude:{
            type:Number,
            required:true,
            min:-180,
            max:180
        },
        lastUpdated:{
            type:Date,
            default:Date.now
        },
    },
    {
        timestamps:true,
    }
);
const Location = mongoose.models.Location ||
mongoose.model("Location",locationSchema)

export default Location;