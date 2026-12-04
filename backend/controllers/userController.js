
const { sql, getPool } = require("../config/db");
const bcrypt = require("bcryptjs");

// ຟັງຊັນສ້າງ User ໃໝ່ໂດຍ Admin
exports.createUser = async (req, res) => {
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
    if (!fullName || !username || !email || !password || !userType) {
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

    if (!["Doctor", "Staff"].includes(userType)) {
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
        FROM Users
        WHERE username = @username OR email = @email
      `);

    if (duplicate.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username ຫຼື Email ນີ້ມີຢູ່ແລ້ວ"
      });
    }

    // ກຳນົດ Role User ຈາກ Database
    const roleResult = await pool.request()
      .input("roleName", sql.VarChar(30), "User")
      .query(`
        SELECT role_id
        FROM Roles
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

    // ບັນທຶກ User ໃໝ່
    const result = await pool.request()
      .input("roleId", sql.Int, roleResult.recordset[0].role_id)
      .input("fullName", sql.NVarChar(150), fullName.trim())
      .input("username", sql.VarChar(50), username.trim())
      .input("email", sql.VarChar(150), email.trim())
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .input("phone", sql.VarChar(30), phone || null)
      .input("department", sql.NVarChar(150), department || null)
      .input("userType", sql.VarChar(20), userType)
      .query(`
        INSERT INTO Users (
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
      message: "ສ້າງບັນຊີ User ສຳເລັດ",
      data: {
        userId: result.recordset[0].user_id,
        fullName,
        username,
        email,
        role: "User",
        userType
      }
    });

  } catch (error) {
    console.error("Create user error:", error);

    return res.status(500).json({
      success: false,
      message: "ສ້າງບັນຊີ User ບໍ່ສຳເລັດ"
    });
  }
};

// ຟັງຊັນດຶງລາຍຊື່ Users ທັງໝົດ
exports.getUsers = async (req, res) => {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        u.user_id,
        u.full_name,
        u.username,
        u.email,
        u.phone,
        u.department,
        u.user_type,
        u.is_active,
        u.created_at,
        u.updated_at,
        r.role_name AS role
      FROM Users u
      INNER JOIN Roles r ON u.role_id = r.role_id
      ORDER BY u.user_id DESC
    `);

    return res.json({
      success: true,
      data: result.recordset
    });

  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "ດຶງລາຍຊື່ Users ບໍ່ສຳເລັດ"
    });
  }
};

// ຟັງຊັນແກ້ໄຂຂໍ້ມູນ User
exports.updateUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const {
      fullName,
      username,
      email,
      password,
      phone,
      department,
      userType
    } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "User ID ບໍ່ຖືກຕ້ອງ"
      });
    }

    if (!fullName || !username || !email || !userType) {
      return res.status(400).json({
        success: false,
        message: "ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບຖ້ວນ"
      });
    }

    if (password && password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password ຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວອັກສອນ"
      });
    }

    if (!["Doctor", "Staff"].includes(userType)) {
      return res.status(400).json({
        success: false,
        message: "ປະເພດ User ບໍ່ຖືກຕ້ອງ"
      });
    }

    const pool = await getPool();

    // ກວດສອບວ່າ User ມີຢູ່ແທ້ ແລະບໍ່ແມ່ນ Admin
    const existingUser = await pool.request()
      .input("userId", sql.Int, userId)
      .query(`
        SELECT u.user_id, r.role_name
        FROM Users u
        INNER JOIN Roles r ON u.role_id = r.role_id
        WHERE u.user_id = @userId
      `);

    if (existingUser.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "ບໍ່ພົບ User ນີ້"
      });
    }

    if (existingUser.recordset[0].role_name === "Admin") {
      return res.status(403).json({
        success: false,
        message: "ບໍ່ອະນຸຍາດແກ້ໄຂບັນຊີ Admin ຜ່ານລະບົບນີ້"
      });
    }

    // ກວດສອບ Username ແລະ Email ຊ້ຳ
    const duplicate = await pool.request()
      .input("userId", sql.Int, userId)
      .input("username", sql.VarChar(50), username.trim())
      .input("email", sql.VarChar(150), email.trim())
      .query(`
        SELECT user_id
        FROM Users
        WHERE (username = @username OR email = @email)
          AND user_id <> @userId
      `);

    if (duplicate.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Username ຫຼື Email ນີ້ມີຜູ້ໃຊ້ແລ້ວ"
      });
    }

    const passwordHash = password
      ? await bcrypt.hash(password, 10)
      : null;

    // ອັບເດດຂໍ້ມູນ User ໂດຍບໍ່ປ່ຽນ Role
    await pool.request()
      .input("userId", sql.Int, userId)
      .input("fullName", sql.NVarChar(150), fullName.trim())
      .input("username", sql.VarChar(50), username.trim())
      .input("email", sql.VarChar(150), email.trim())
      .input("phone", sql.VarChar(30), phone || null)
      .input("department", sql.NVarChar(150), department || null)
      .input("userType", sql.VarChar(20), userType)
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .query(`
        UPDATE Users
        SET
          full_name = @fullName,
          username = @username,
          email = @email,
          phone = @phone,
          department = @department,
          user_type = @userType,
          password_hash = COALESCE(@passwordHash, password_hash),
          updated_at = GETDATE()
        WHERE user_id = @userId
      `);

    return res.json({
      success: true,
      message: "ແກ້ໄຂຂໍ້ມູນ User ສຳເລັດ"
    });

  } catch (error) {
    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "ແກ້ໄຂຂໍ້ມູນ User ບໍ່ສຳເລັດ"
    });
  }
};

// ຟັງຊັນເປີດ ຫຼື ປິດບັນຊີ User
exports.toggleUserStatus = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "User ID ບໍ່ຖືກຕ້ອງ"
      });
    }

    const pool = await getPool();

    // ກວດສອບວ່າ User ມີຢູ່ ແລະດຶງ Role
    const userResult = await pool.request()
      .input("userId", sql.Int, userId)
      .query(`
        SELECT
          u.user_id,
          u.is_active,
          r.role_name
        FROM Users u
        INNER JOIN Roles r ON u.role_id = r.role_id
        WHERE u.user_id = @userId
      `);

    if (userResult.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "ບໍ່ພົບ User ນີ້"
      });
    }

    if (userResult.recordset[0].role_name === "Admin") {
      return res.status(403).json({
        success: false,
        message: "ບໍ່ອະນຸຍາດປ່ຽນສະຖານະບັນຊີ Admin"
      });
    }

    const newStatus = !userResult.recordset[0].is_active;

    await pool.request()
      .input("userId", sql.Int, userId)
      .input("isActive", sql.Bit, newStatus)
      .query(`
        UPDATE Users
        SET
          is_active = @isActive,
          updated_at = GETDATE()
        WHERE user_id = @userId
      `);

    return res.json({
      success: true,
      message: newStatus
        ? "ເປີດໃຊ້ບັນຊີ User ສຳເລັດ"
        : "ປິດໃຊ້ບັນຊີ User ສຳເລັດ",
      is_active: newStatus
    });

  } catch (error) {
    console.error("Toggle user status error:", error);

    return res.status(500).json({
      success: false,
      message: "ເກີດຂໍ້ຜິດພາດພາຍໃນ Server"
    });
  }
};
