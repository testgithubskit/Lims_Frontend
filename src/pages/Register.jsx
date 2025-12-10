import { Form, Input, Button, Select, message } from "antd";
import { UserOutlined, LockOutlined, IdcardOutlined, TeamOutlined } from "@ant-design/icons";
import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

const { Option } = Select;

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  useEffect(() => {
    message.config({
      top: 100,
      duration: 3,
      maxCount: 1,
    });
  }, []);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/register", values);
      
      messageApi.success({
        content: "Registration successful! Redirecting to login...",
        duration: 2,
      });

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Registration failed. Please try again.";
      messageApi.error({
        content: errorMsg,
        duration: 3,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <style>
        {`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          html, body, #root {
            height: 100%;
            width: 100%;
            margin: 0;
            padding: 0;
            overflow-x: hidden;
          }
          
          .register-wrapper {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100vw;
            height: 100vh;
          }
          
          .register-container {
            width: 100%;
            max-width: 450px;
            margin: 0 auto;
          }
          
          @media (max-width: 480px) {
            .register-container {
              max-width: 100%;
              padding: 0 10px;
            }
            
            .register-box {
              padding: 30px 20px !important;
            }
            
            .register-title {
              font-size: 20px !important;
            }
          }
          
          @media (max-width: 360px) {
            .register-box {
              padding: 25px 15px !important;
            }
          }
          
          .ant-message {
            z-index: 10000 !important;
            position: fixed !important;
          }
          
          .ant-message-notice-content {
            padding: 10px 16px !important;
            background: #fff !important;
            border-radius: 4px !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
          }
          
          .ant-input-affix-wrapper {
            border-radius: 4px !important;
          }
          
          .ant-input {
            border-radius: 4px !important;
          }
          
          .ant-select-selector {
            border-radius: 4px !important;
          }
        `}
      </style>

      <div className="register-wrapper" style={{
        background: "#e8e8e8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        overflowY: "auto"
      }}>
        <div className="register-container">
          <div className="register-box" style={{
            background: "white",
            borderRadius: "8px",
            padding: "50px 40px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
            margin: "20px 0"
          }}>
            <h1 className="register-title" style={{
              textAlign: "center",
              marginBottom: "10px",
              fontSize: "28px",
              fontWeight: "600",
              color: "#333",
              letterSpacing: "0.5px"
            }}>
               Quotation Software
            </h1>
            <p style={{
              textAlign: "center",
              color: "#8c8c8c",
              fontSize: "14px",
              marginBottom: "35px",
              fontWeight: "400"
            }}>
              Create Account
            </p>

            <Form
              onFinish={onFinish}
              layout="vertical"
              requiredMark={false}
            >
              <Form.Item
                name="name"
                rules={[{ required: true, message: "Please enter your full name" }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: "#bfbfbf", fontSize: "16px" }} />}
                  placeholder="Full Name"
                  size="large"
                  style={{
                    borderRadius: "4px",
                    fontSize: "14px",
                    height: "45px",
                    border: "1px solid #d9d9d9"
                  }}
                />
              </Form.Item>

              <Form.Item
                name="employee_id"
                rules={[{ required: true, message: "Please enter your employee ID" }]}
              >
                <Input
                  prefix={<IdcardOutlined style={{ color: "#bfbfbf", fontSize: "16px" }} />}
                  placeholder="Employee ID"
                  size="large"
                  style={{
                    borderRadius: "4px",
                    fontSize: "14px",
                    height: "45px",
                    border: "1px solid #d9d9d9"
                  }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[
                  { required: true, message: "Please enter your password" },
                  { min: 6, message: "Password must be at least 6 characters" },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: "#bfbfbf", fontSize: "16px" }} />}
                  placeholder="Password"
                  size="large"
                  style={{
                    borderRadius: "4px",
                    fontSize: "14px",
                    height: "45px",
                    border: "1px solid #d9d9d9"
                  }}
                />
              </Form.Item>

              <Form.Item
                name="role"
                rules={[{ required: true, message: "Please select your role" }]}
                style={{ marginBottom: "30px" }}
              >
                <Select
                  placeholder="Select Role"
                  size="large"
                  suffixIcon={<TeamOutlined style={{ color: "#bfbfbf" }} />}
                  style={{
                    borderRadius: "4px"
                  }}
                >
                  <Option value="supervisor">Supervisor</Option>
                  <Option value="operator">Operator</Option>
                  <Option value="data_entry">Data Entry</Option>
                  <Option value="ppm_supervisor">PPM Supervisor</Option>
                  <Option value="scientist">Scientist</Option>
                </Select>
              </Form.Item>

              <Form.Item style={{ marginBottom: "20px" }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  block
                  style={{
                    height: "45px",
                    fontSize: "16px",
                    fontWeight: "400",
                    borderRadius: "4px",
                    background: "#1890ff",
                    border: "none",
                    boxShadow: "0 2px 4px rgba(24, 144, 255, 0.2)"
                  }}
                >
                  Create Account
                </Button>
              </Form.Item>

              <div style={{ 
                textAlign: "center", 
                fontSize: "14px", 
                color: "#595959" 
              }}>
                Already have an account?{" "}
                <Link 
                  to="/" 
                  style={{ 
                    color: "#1890ff", 
                    textDecoration: "none",
                    fontWeight: "400"
                  }}
                >
                  Sign in here
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;