const router = require("express").Router();
const { userAuth } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const c = require("../controllers/authController");

router.post("/register", asyncHandler(c.register));
router.post("/login", asyncHandler(c.login));
router.post("/admin-login", asyncHandler(c.adminLogin));

router.get("/me", userAuth, asyncHandler(c.me));
router.post("/addresses", userAuth, asyncHandler(c.addAddress));
router.put("/addresses/:addressId", userAuth, asyncHandler(c.updateAddress));
router.delete("/addresses/:addressId", userAuth, asyncHandler(c.deleteAddress));

module.exports = router;
