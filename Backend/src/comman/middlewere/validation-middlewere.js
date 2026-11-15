import Api_Error from "../utiles/Api-Error.js"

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