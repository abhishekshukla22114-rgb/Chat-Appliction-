class APi_error extends Error{
    constructor(statusCode, message){
        super(message)
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor)
    }

    static badRequest(message = "Bad Request"){
        return new APi_error(400, message);
    }
    static unauthorized(message = "Unauthorized"){
        return new APi_error(401, message);
    }
    static conflict(message = "Conflict"){
        return new APi_error(409, message);
    }
    static notFound(message = "no data hear"){
        return new APi_error(404, message)
    }
    static forbidden(message = "Forbidden"){
        return new APi_error(403, message)
    }
}

export default APi_error;
