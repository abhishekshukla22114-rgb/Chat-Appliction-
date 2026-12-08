import express from "express"

import {authenticate} from "../auth/auth.middlwere.js"
import {sendMessage, getMessage} from  "./message.controller.js";

const router = express.Router();

router.post("/send/:reciverId", authenticate, sendMessage);
router.get("/reload/:selectUser", authenticate,getMessage);

export default router;


