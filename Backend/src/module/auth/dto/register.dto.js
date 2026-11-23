import Joi from "joi";
import BaseDto from "../../../comman/dto/base.dto.js";

class RegisterDto extends BaseDto{
    static schema = Joi.object({
    name: Joi.string().trim().min(2).max(45).required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().trim().min(4).max(30).required(),
    phone_number: Joi.string().trim().min(10).max(10).required()
    });
}

export default RegisterDto;