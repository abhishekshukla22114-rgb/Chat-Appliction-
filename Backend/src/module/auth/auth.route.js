import {Router} from 'express';
import * as controller from './auth.controller.js';
import validate from '../../comman/middlewere/validation-middlewere.js';
import LoginDto from './dto/login.dto.js';
import RegisterDto from './dto/register.dto.js';
import RefreshDto from './dto/refresh.dto.js';
import { authenticate } from './auth.middlwere.js';


const router = Router();

router.post('/register',validate(RegisterDto), controller.registerDto);

router.post('/login',validate(LoginDto), controller.loginDto);

router.post('/logout',authenticate,controller.logout)

router.get("/users", authenticate, controller.takeUser);

router.post('/refresh', controller.refreshDto);   

router.post("/save-subscription", authenticate, controller.savePushSubscription);
router.post("/remove-subscription", authenticate, controller.removePushSubscription);

export default router;