import { useState } from 'react';
import axios from 'axios';
import {useNavigate} from 'react-router-dom'
import '../App.css';
import Login from './Login.jsx'



function Register() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone_number: '',
    });

    const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleRegister = async (e) => {
    e.preventDefault();

    try {
        const response = await axios.post('http://localhost:4000/auth/register', formData);
        console.log('User Saved:', response.data);
        alert('Registration Successful!');
        setFormData({ name: '', email: '', password: '', phone_number: '' });
        navigate('/login')
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        alert(error.response?.data?.message || 'Something went wrong');
    }
    };

    if (showLogin) {
        return <Login onRegister={() => setShowLogin(false)} />;
    }

    return (
    <div className="auth-page">
        <form className="register-form" onSubmit={handleRegister}>
        <div className="form-header">
            <p className="eyebrow">Welcome</p>
            <h1>Create Account</h1>
        </div>

        <div className="field-group">
            <label htmlFor="name">Full Name</label>
            <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
            />
        </div>

        <div className="field-group">
            <label htmlFor="email">Email Address</label>
            <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            />
        </div>

        <div className="field-group">
            <label htmlFor="password">Password</label>
            <input
            id="password"
            name="password"
            type="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
            />
        </div>

        <div className="field-group">
            <label htmlFor="phone_number">Phone Number</label>
            <input
            id="phone_number"
            name="phone_number"
            type="tel"
            placeholder="Enter 10-digit phone number"
            value={formData.phone_number}
            onChange={handleChange}
            required
            />
        </div>

        <button type="submit" className="submit-btn">
            Register
        </button>
        <p className="register-switch">
            Already have an account?{' '}
            <button
            type="button"
            className="text-button"
            onClick={() => navigate('/login')}
            >
            Sign in
            </button>
        </p>
        </form>
    </div>
    );
}

export default Register; 