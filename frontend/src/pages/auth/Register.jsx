
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  CalendarDays,
  User,
  Mail,
  LockKeyhole,
  Phone,
  Building2,
  Eye,
  EyeOff,
  Languages,
  UserRound,
} from "lucide-react";
import "./Register.css";

function Register() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    department: "",
    userType: "Staff",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isLao = i18n.language === "lo";

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (
      !formData.fullName.trim() ||
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setErrorMessage(
        isLao
          ? "ກະລຸນາປ້ອນຂໍ້ມູນທີ່ຈຳເປັນໃຫ້ຄົບ"
          : "Please fill in all required fields"
      );
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage(
        isLao
          ? "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 8 ຕົວ"
          : "Password must be at least 8 characters"
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage(
        isLao
          ? "ລະຫັດຜ່ານບໍ່ກົງກັນ"
          : "Passwords do not match"
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            username: formData.username.trim(),
            email: formData.email.trim(),
            password: formData.password,
            phone: formData.phone.trim(),
            department: formData.department.trim(),
            userType: formData.userType,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Registration failed");
      }

      setSuccessMessage(
        isLao
          ? "ລົງທະບຽນສຳເລັດ! ກະລຸນາ Login"
          : "Registration successful! Please sign in."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      setErrorMessage(
        error.message ||
        (isLao ? "ລົງທະບຽນບໍ່ສຳເລັດ" : "Registration failed")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-language">
        <Languages size={18} />
        <button
          type="button"
          className={isLao ? "active" : ""}
          onClick={() => changeLanguage("lo")}
        >
          ລາວ
        </button>
        <button
          type="button"
          className={!isLao ? "active" : ""}
          onClick={() => changeLanguage("en")}
        >
          EN
        </button>
      </div>

      <div className="register-card">
        <div className="register-logo">
          <CalendarDays size={36} />
        </div>

        <h1>Meeting Room</h1>
        <p className="register-welcome">
          {isLao ? "ສ້າງບັນຊີໃໝ່" : "Create New Account"}
        </p>
        <p className="register-description">
          {isLao
            ? "ກະລຸນາປ້ອນຂໍ້ມູນເພື່ອລົງທະບຽນ"
            : "Please complete the form to register"}
        </p>

        <form onSubmit={handleRegister}>
          <label>{isLao ? "ຊື່ ແລະ ນາມສະກຸນ *" : "Full Name *"}</label>
          <div className="register-input">
            <User size={19} />
            <input
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder={isLao ? "ປ້ອນຊື່ເຕັມ" : "Enter full name"}
              autoComplete="name"
            />
          </div>

          <label>{isLao ? "ຊື່ຜູ້ໃຊ້ *" : "Username *"}</label>
          <div className="register-input">
            <UserRound size={19} />
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder={isLao ? "ປ້ອນ Username" : "Enter username"}
              autoComplete="username"
            />
          </div>

          <label>Email *</label>
          <div className="register-input">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
              autoComplete="email"
            />
          </div>

          <label>{isLao ? "ປະເພດບຸກຄະລາກອນ" : "Personnel Type"}</label>
          <div className="register-input">
            <UserRound size={19} />
            <select
              name="userType"
              value={formData.userType}
              onChange={handleChange}
            >
              <option value="Staff">{isLao ? "ພະນັກງານ (Staff)" : "Staff"}</option>
              <option value="Doctor">{isLao ? "ແພດ (Doctor)" : "Doctor"}</option>
            </select>
          </div>

          <label>{isLao ? "ພະແນກ" : "Department"}</label>
          <div className="register-input">
            <Building2 size={19} />
            <input
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder={isLao ? "ປ້ອນພະແນກ" : "Enter department"}
            />
          </div>

          <label>{isLao ? "ເບີໂທລະສັບ" : "Phone Number"}</label>
          <div className="register-input">
            <Phone size={19} />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="020..."
              autoComplete="tel"
            />
          </div>

          <label>{isLao ? "ລະຫັດຜ່ານ *" : "Password *"}</label>
          <div className="register-input">
            <LockKeyhole size={19} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={isLao ? "ຢ່າງໜ້ອຍ 8 ຕົວ" : "At least 8 characters"}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="register-show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <label>{isLao ? "ຢືນຢັນລະຫັດຜ່ານ *" : "Confirm Password *"}</label>
          <div className="register-input">
            <LockKeyhole size={19} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder={isLao ? "ປ້ອນລະຫັດຜ່ານອີກຄັ້ງ" : "Confirm your password"}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="register-show-password"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errorMessage && (
            <div className="register-error">{errorMessage}</div>
          )}

          {successMessage && (
            <div className="register-success">{successMessage}</div>
          )}

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading
              ? (isLao ? "ກຳລັງລົງທະບຽນ..." : "Registering...")
              : (isLao ? "ລົງທະບຽນ" : "Register")}
          </button>
        </form>

        <div className="register-footer">
          {isLao ? "ມີບັນຊີແລ້ວ?" : "Already have an account?"}
          {" "}
          <Link to="/login">
            {isLao ? "ເຂົ້າລະບົບ" : "Sign In"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
