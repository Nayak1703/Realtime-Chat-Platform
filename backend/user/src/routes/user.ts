import express from "express";
import {
    getAllUser,
    getUser,
    loginUser,
    myProfile,
    updateName,
    verifyUser,
} from "../controllers/user.js";
import { isAuth } from "../middleware/isAuth.js";

const router = express.Router();

router.post("/login", loginUser);
router.post("/verify", verifyUser);
router.get("/me", isAuth, myProfile);
router.post("/users/all", isAuth, getAllUser);
router.get("/users/:id", getUser);
router.post("/update/user", isAuth, updateName);

export default router;
