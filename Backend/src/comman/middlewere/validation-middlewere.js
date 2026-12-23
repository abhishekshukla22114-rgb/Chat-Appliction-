import Api_Error from "../utiles/APi_Error.js"

const validate = (Dtoclass)=>{
    return (req, res, next) =>{
        const {errors, value} =  Dtoclass.validate(req.body)

        if(errors){
            throw Api_Error.badRequest(errors.join("; "))
        }
        req.body = value
        next();
    }
}

export default validate