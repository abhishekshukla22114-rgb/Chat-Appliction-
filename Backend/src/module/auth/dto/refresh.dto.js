import joi from "joi";
import BaseDto from "../../../comman/dto/base.dto.js";

class RefreshDto extends BaseDto{
    static schema = joi.object({
        refreshToken: joi.string().trim().required(),
    })
}

export default RefreshDto;