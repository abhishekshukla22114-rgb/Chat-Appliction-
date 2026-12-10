import require from "joi";
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        require: [true,"Name is required"]
    },
    email:{
        type:String,
        unique:true,
        require:[true,"Email is required"]
    },
    password:{
        type:String,
        require:true,
    },
    phone_number:{
        type:String,
        min:'10',
        max:'10',
        require:[true, "Phone number is required"],
    },
    isVerified:{
        type: Boolean,
        default: false,
    },
    verificationToken:{type: String,select: false},
    refreshtoken:{type: String, select:false},
    resetPasswordtoken: {type: String, select:false},
    resetpasswordExpires: {type: Date, select: false},
    PushSubscription:{
    type:Object,
    default:null,
}
    
},{
    timestamps : true,
})



userSchema.methods.comparePassword = async function(candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
}   

export default mongoose.model("User",userSchema);