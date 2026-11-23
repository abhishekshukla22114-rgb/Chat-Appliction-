import express from "express"

import {authenticate} from "../auth/auth.middlwere.js"
import {sendMessage, getMessage} from  "./message.controller.js";

const router = express.Router();
router.post("/send/:receicerId", authenticate, sendMessage);
router.get("/:userToChatId", authenticate,getMessage);

export default router;
