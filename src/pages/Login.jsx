import { Form, Input, Button, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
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

  const handleLogin = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));

    // Route based on role
    switch (userData.role) {
      case 'data_entry':
        navigate('/dashboard/data-entry');
        break;
      case 'operator':
        navigate('/dashboard/operator');
        break;
      case 'scientist':
        navigate('/dashboard/scientist');
        break;
      case 'supervisor':
        navigate('/dashboard/supervisor');
        break;
      case 'ppm_supervisor':
        navigate('/dashboard/ppm-supervisor');
        break;
      default:
        messageApi.error("Unknown role. Please contact administrator.");
        navigate('/');
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login", values);

      messageApi.success({
        content: "Successfully logged in!",
        duration: 2,
      });

      if (res.data.user) {
        handleLogin(res.data.user);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Invalid Employee ID or Password!";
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
          
          .login-wrapper {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100vw;
            height: 100vh;
          }
          
          .login-container {
            width: 100%;
            max-width: 450px;
            margin: 0 auto;
          }
          
          @media (max-width: 480px) {
            .login-container {
              max-width: 100%;
              padding: 0 10px;
            }
            
            .login-box {
              padding: 30px 20px !important;
            }
            
            .login-title {
              font-size: 20px !important;
            }
          }
          
          @media (max-width: 360px) {
            .login-box {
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
        `}
      </style>

      <div className="login-wrapper" style={{
        background: "#e8e8e8",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
      }}>
        <div className="login-container">
          <div className="login-box" style={{
            background: "white",
            borderRadius: "8px",
            padding: "50px 40px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
          }}>
            <h1 className="login-title" style={{
              textAlign: "center",
              marginBottom: "40px",
              fontSize: "28px",
              fontWeight: "600",
              color: "#333",
              letterSpacing: "0.5px"
            }}>
               Quotation Software
            </h1>

            <Form
              onFinish={onFinish}
              layout="vertical"
              requiredMark={false}
            >
              <Form.Item
                name="employee_id"
                rules={[{ required: true, message: "Please enter your employee id" }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: "#bfbfbf", fontSize: "16px" }} />}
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
                rules={[{ required: true, message: "Please enter your password" }]}
                style={{ marginBottom: "30px" }}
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
                  Log in
                </Button>
              </Form.Item>

              <div style={{
                textAlign: "center",
                fontSize: "14px",
                color: "#595959"
              }}>
                Don't have an account?{" "}
                <Link
                  to="/register"
                  style={{
                    color: "#1890ff",
                    textDecoration: "none",
                    fontWeight: "400"
                  }}
                >
                  Register here
                </Link>
              </div>
            </Form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;