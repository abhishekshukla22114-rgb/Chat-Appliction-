import mongoose, { Schema } from 'mongoose'

const messageSchema = new mongoose.Schema({
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "User",
        require:true,

    },
    reciverId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        require:true,

    },
    text:{
        type:String,
        require:true,
        trim: true,
    }
}, {timestamps: true});

export const Message = mongoose.model("Message", messageSchema);