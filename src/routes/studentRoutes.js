const router = require("express").Router();
const controller = require("../controllers/studentController");
const {
  validate,
  idRule,
  studentRules,
  studentPatchRules
} = require("../middleware/validate");

router.get("/", controller.getAll);
router.get("/:id", idRule, validate, controller.getById);
router.get("/:id/courses", idRule, validate, controller.getCourses);
router.post("/", studentRules, validate, controller.create);
router.put("/:id", idRule, studentRules, validate, controller.update);
router.patch("/:id", idRule, studentPatchRules, validate, controller.patch);
router.delete("/:id", idRule, validate, controller.remove);

module.exports = router;