import {Router} from 'express';
import * as controller from './auth.controller.js';
import validate from '../../comman/middlewere/validation-middlewere.js';
import LoginDto from './dto/login.dto.js';
import RegisterDto from './dto/register.dto.js';
import RefreshDto from './dto/refresh.dto.js';
import { authenticate } from './auth.middlwere.js';

// console.log("------>",authenticate);
// console.log("DEBUG authenticate:", authenticate);
// console.log("DEBUG controller:", controller);
// console.log("DEBUG controller.logout:", controller?.logout);

const router = Router();

router.post('/register',validate(RegisterDto), controller.registerDto);

router.post('/login',validate(LoginDto), controller.loginDto);

router.post('/logout',authenticate,controller.logout)

router.get("/users", authenticate, controller.takeUser);

router.post('/refresh',validate(RefreshDto), controller.refreshDto);    

export default router;