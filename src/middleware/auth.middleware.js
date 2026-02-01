const Token = require("jsonwebtoken");
const authmodel = require("../model/app.model");

module.exports = async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized, login required"
    });
  }

  try {
    const decoded = Token.verify(token, process.env.JSON_TOKEN);

    const user = await authmodel
      .findById(decoded.id)
      .select("-password -__v")
      .lean();

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    // 🔥 IMPORTANT: user attach kar diya
    req.user = user;

    next(); // controller ko bhej do

  } catch (err) {
    return res.status(401).json({
      message: "Invalid token"
    });
  }
};
