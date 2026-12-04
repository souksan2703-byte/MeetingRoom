
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getPool, sql } = require("../config/db");

// ຟັງຊັນເຂົ້າລະບົບ
exports.login = async (req, res) => {
  try {
    // ຮັບ Username ແລະ Password
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "ກະລຸນາປ້ອນ Username ແລະ Password"
      });
    }

    // ເຊື່ອມຕໍ່ Database
    const pool = await getPool();

    // ຄົ້ນຫາຂໍ້ມູນ User
    const result = await pool.request()
      .input("username", sql.VarChar(50), username.trim())
      .query(`
        SELECT
          u.user_id,
          u.full_name,
          u.username,
          u.email,
          u.password_hash,
          u.is_active,
          u.user_type,
          r.role_name
        FROM dbo.Users u
        INNER JOIN dbo.Roles r
          ON u.role_id = r.role_id
        WHERE u.username = @username
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Username ຫຼື Password ບໍ່ຖືກຕ້ອງ"
      });
    }

    const user = result.recordset[0];

    // ກວດສອບສະຖານະບັນຊີ
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "ບັນຊີນີ້ຖືກປິດໃຊ້ງານ"
      });
    }

    // ກວດສອບ Password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Username ຫຼື Password ບໍ່ຖືກຕ້ອງ"
      });
    }

    // ສ້າງ JWT Token
    const token = jwt.sign(
      {
        userId: user.user_id,
        role: user.role_name,
        userType: user.user_type
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    // ສົ່ງຂໍ້ມູນກັບໄປ Frontend
    return res.json({
      success: true,
      message: "ເຂົ້າລະບົບສຳເລັດ",
      token,
      user: {
        id: user.user_id,
        fullName: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role_name,
        userType: user.user_type
      }
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "ເກີດຂໍ້ຜິດພາດພາຍໃນ Server"
    });
  }
};

// ຟັງຊັນລົງທະບຽນ User ໃໝ່
exports.register = async (req, res) => {
  try {
    const {
      fullName,
      username,
      email,
      password,
      phone,
      department,
      userType
    } = req.body;

    // ກວດສອບຂໍ້ມູນ
    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບຖ້ວນ"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password ຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ"
      });
    }

    // ກວດສອບປະເພດ User
    if (
      userType &&
      !["Doctor", "Staff"].includes(userType)
    ) {
      return res.status(400).json({
        success: false,
        message: "ປະເພດ User ບໍ່ຖືກຕ້ອງ"
      });
    }

    const pool = await getPool();

    // ກວດສອບ Username ແລະ Email ຊ້ຳ
    const duplicate = await pool.request()
      .input("username", sql.VarChar(50), username.trim())
      .input("email", sql.VarChar(150), email.trim())
      .query(`
        SELECT user_id
        FROM dbo.Users
        WHERE username = @username OR email = @email
      `);

    if (duplicate.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username ຫຼື Email ນີ້ມີຢູ່ແລ້ວ"
      });
    }

    // ຄົ້ນຫາ Role User ຈາກ Database
    const roleResult = await pool.request()
      .input("roleName", sql.VarChar(30), "User")
      .query(`
        SELECT role_id
        FROM dbo.Roles
        WHERE role_name = @roleName
      `);

    if (roleResult.recordset.length === 0) {
      return res.status(500).json({
        success: false,
        message: "ບໍ່ພົບ Role User ໃນລະບົບ"
      });
    }

    // ເຂົ້າລະຫັດ Password
    const passwordHash = await bcrypt.hash(password, 10);

    // ບັນທຶກບັນຊີໃໝ່
    const result = await pool.request()
      .input("roleId", sql.Int, roleResult.recordset[0].role_id)
      .input("fullName", sql.NVarChar(150), fullName.trim())
      .input("username", sql.VarChar(50), username.trim())
      .input("email", sql.VarChar(150), email.trim())
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .input("phone", sql.VarChar(30), phone || null)
      .input("department", sql.NVarChar(150), department || null)
      .input("userType", sql.VarChar(20), userType || null)
      .query(`
        INSERT INTO dbo.Users (
          role_id,
          full_name,
          username,
          email,
          password_hash,
          phone,
          department,
          user_type,
          is_active
        )
        OUTPUT INSERTED.user_id
        VALUES (
          @roleId,
          @fullName,
          @username,
          @email,
          @passwordHash,
          @phone,
          @department,
          @userType,
          1
        )
      `);

    return res.status(201).json({
      success: true,
      message: "ລົງທະບຽນສຳເລັດ",
      data: {
        userId: result.recordset[0].user_id,
        fullName,
        username,
        email,
        role: "User",
        userType: userType || null
      }
    });

  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "ລົງທະບຽນບໍ່ສຳເລັດ"
    });
  }
};
