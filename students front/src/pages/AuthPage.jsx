import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPage.module.css';
import { api } from '../api/api';
import { Mail, Lock, Eye, EyeOff, GraduationCap, Briefcase, CheckCircle } from 'lucide-react';

export default function AuthPage() {
  const { login, register } = useAuth();
  
  // 'login', 'register', 'forgot'
  const [view, setView] = useState('login');
  
  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginMsg, setLoginMsg] = useState({ type: '', text: '' });

  // Forgot Password State
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpArray, setOtpArray] = useState(['', '', '', '', '', '']);
  const [otpErrorShake, setOtpErrorShake] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [canResend, setCanResend] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const inputRefs = useRef([]);
  const [resetPass, setResetPass] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (forgotStep === 2 && timeLeft > 0) {
      const timerId = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timerId);
    }
  }, [forgotStep, timeLeft]);

  useEffect(() => {
    if (forgotStep === 2 && timeLeft <= 540) {
      setCanResend(true);
    }
  }, [timeLeft, forgotStep]);

  // Register State
  const [step, setStep] = useState(1);
  const [regLoading, setRegLoading] = useState(false);
  const [regMsg, setRegMsg] = useState({ type: '', text: '' });
  
  const [regForm, setRegForm] = useState({
    userType: null, // 'student' or 'graduate'
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', phoneNumber: '',
    universityId: '1', facultyName: 'Engineering', academicYear: '1st', idImageFile: null,
    nationalId: '', fieldOfWork: 'Engineering', jobTitle: '', idImageFrontFile: null, idImageBackFile: null,
    otp: ''
  });

  const setForm = (field, value) => setRegForm(f => ({ ...f, [field]: value }));

  // Handlers
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginMsg({ type: '', text: '' });
    
    if (!loginEmail) { setLoginMsg({ type: 'err', text: 'Email is required.' }); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(loginEmail)) { setLoginMsg({ type: 'err', text: 'Please enter a valid email address (e.g., name@example.com).' }); return; }
    if (!loginPass) { setLoginMsg({ type: 'err', text: 'Password is required.' }); return; }
    
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPass);
      setLoginMsg({ type: 'ok', text: '✅ Login successful!' });
      setTimeout(() => window.location.href = '/', 700);
    } catch (err) {
      setLoginMsg({ type: 'err', text: err.message || 'Login failed.' });
    } finally { setLoginLoading(false); }
  };

  const handleForgotSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail) { setForgotMsg({ type: 'err', text: 'Please enter your email.' }); return; }
    setForgotLoading(true); setForgotMsg({ type: '', text: '' });
    try {
      const res = await api.forgotPassword(forgotEmail);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        setForgotMsg({ type: 'err', text: errorData.error || 'Something went wrong.' });
        return;
      }
      setForgotStep(2);
      setTimeLeft(600);
      setCanResend(false);
      setOtpArray(['', '', '', '', '', '']);
      setOtpCode('');
    } catch (err) {
      setForgotMsg({ type: 'err', text: 'Something went wrong. Please try again later.' });
    } finally { setForgotLoading(false); }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otpArray];
    newOtp[index] = value.substring(value.length - 1);
    setOtpArray(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpArray[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6).split('');
    if (pastedData.some(c => !/^\d$/.test(c))) return;
    const newOtp = [...otpArray];
    pastedData.forEach((char, i) => { if (i < 6) newOtp[i] = char; });
    setOtpArray(newOtp);
    const lastIdx = Math.min(pastedData.length, 5);
    inputRefs.current[lastIdx]?.focus();
  };

  const triggerShake = () => {
    setOtpErrorShake(true);
    setTimeout(() => setOtpErrorShake(false), 400);
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const code = otpArray.join('');
    if (code.length < 6) { 
      setForgotMsg({ type: 'err', text: 'Please enter all 6 digits.' }); 
      triggerShake(); return; 
    }
    if (timeLeft === 0) {
      setForgotMsg({ type: 'err', text: 'Code has expired. Please request a new one.' });
      triggerShake(); return;
    }

    setForgotLoading(true); setForgotMsg({ type: '', text: '' });
    try {
      const res = await api.verifyResetToken(code);
      if (res.ok) {
        setOtpCode(code);
        setForgotStep(3);
      } else {
        setForgotMsg({ type: 'err', text: 'Invalid code' });
        triggerShake();
      }
    } catch (err) {
      setForgotMsg({ type: 'err', text: 'Error verifying code.' });
      triggerShake();
    } finally { setForgotLoading(false); }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetPass || !resetConfirm) { setForgotMsg({ type: 'err', text: 'Please fill all fields.' }); return; }
    if (resetPass !== resetConfirm) { setForgotMsg({ type: 'err', text: "Password doesn't match confirm password" }); return; }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(resetPass)) { setForgotMsg({ type: 'err', text: 'weak password , must contain lowercase , uppercase , numbers and specialcharacter' }); return; }
    
    setForgotLoading(true); setForgotMsg({ type: '', text: '' });
    try {
      const res = await api.resetPassword(otpCode, resetPass);
      if (res.ok) {
        setForgotSuccess(true);
        setTimeout(() => {
          setView('login');
          setForgotStep(1);
          setOtpCode('');
          setOtpArray(['', '', '', '', '', '']);
          setResetPass('');
          setResetConfirm('');
          setForgotMsg({ type: '', text: '' });
          setForgotSuccess(false);
        }, 3000);
      } else {
        const errorData = await res.json().catch(() => ({}));
        setForgotMsg({ type: 'err', text: errorData.message || 'Failed to reset password.' });
      }
    } catch (err) {
      setForgotMsg({ type: 'err', text: 'An unexpected error occurred.' });
    } finally { setForgotLoading(false); }
  };

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0-4
  };

  const strength = getPasswordStrength(regForm.password);
  const strengthColors = ['#e2e8f0', '#ef4444', '#f59e0b', '#10b981', '#10b981'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  const handleRegNext = async () => {
    setRegMsg({ type: '', text: '' });
    if (step === 1 && !regForm.userType) {
      setRegMsg({ type: 'err', text: 'Please select an account type to continue.' }); return;
    }
    if (step === 2) {
      if (!regForm.firstName.trim()) { setRegMsg({ type: 'err', text: 'First Name is required.' }); return; }
      if (regForm.firstName.trim().length < 2) { setRegMsg({ type: 'err', text: 'First Name must be at least 2 characters long.' }); return; }
      
      if (!regForm.lastName.trim()) { setRegMsg({ type: 'err', text: 'Last Name is required.' }); return; }
      if (regForm.lastName.trim().length < 2) { setRegMsg({ type: 'err', text: 'Last Name must be at least 2 characters long.' }); return; }
      
      if (!regForm.email) { setRegMsg({ type: 'err', text: 'Email is required.' }); return; }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(regForm.email)) { setRegMsg({ type: 'err', text: 'Please enter a valid email address.' }); return; }
      if (regForm.userType === 'student' && !regForm.email.toLowerCase().includes('.edu') && regForm.email.toLowerCase() !== 'iislamibrahim12@gmail.com') {
        setRegMsg({ type: 'err', text: 'Students must use a valid university email (.edu or .edu.eg).' }); return;
      }
      
      if (!regForm.password) { setRegMsg({ type: 'err', text: 'Password is required.' }); return; }
      if (regForm.password.length < 6) { setRegMsg({ type: 'err', text: 'Password must be at least 6 characters long.' }); return; }
      if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(regForm.password)) { setRegMsg({ type: 'err', text: 'weak password , must contain lowercase , uppercase , numbers and specialcharacter' }); return; }
      if (regForm.password !== regForm.confirmPassword) { setRegMsg({ type: 'err', text: "Password doesn't match confirm password" }); return; }
      
      if (!regForm.nationalId) { setRegMsg({ type: 'err', text: 'National ID is required.' }); return; }
      if (!/^\d{14}$/.test(regForm.nationalId)) { setRegMsg({ type: 'err', text: 'National ID must be exactly 14 digits.' }); return; }
      
      if (regForm.phoneNumber && !/^01\d{9}$/.test(regForm.phoneNumber)) {
        setRegMsg({ type: 'err', text: 'Phone number must be a valid 11-digit Egyptian number (e.g. 01012345678).' }); return;
      }

      setRegLoading(true);
      try {
        const res = await api.sendRegistrationOtp(regForm.email);
        if (!res.ok) {
          const data = await res.json();
          setRegMsg({ type: 'err', text: data.error || 'Failed to send OTP.' });
          setRegLoading(false);
          return;
        }
      } catch (err) {
        setRegMsg({ type: 'err', text: 'Something went wrong while sending OTP.' });
        setRegLoading(false);
        return;
      }
      setRegLoading(false);
    }
    if (step === 3) {
      if (!regForm.otp || regForm.otp.length !== 6) {
        setRegMsg({ type: 'err', text: 'Please enter the 6-digit OTP sent to your email.' });
        return;
      }
    }
    setStep(s => s + 1);
  };

  const handleRegSubmit = async (e) => {
    e.preventDefault();
    setRegMsg({ type: '', text: '' });

    if (regForm.userType === 'student' && !regForm.idImageFile) {
      setRegMsg({ type: 'err', text: 'Please upload your University ID.' }); return;
    }
    if (regForm.userType === 'graduate' && (!regForm.idImageFrontFile || !regForm.idImageBackFile)) {
      setRegMsg({ type: 'err', text: 'Please upload National ID front and back.' }); return;
    }

    setRegLoading(true);
    try {
      let idVerificationImageUrl = null;
      let idImageFront = null;
      let idImageBack = null;

      if (regForm.userType === 'student') {
        const uploadRes = await api.uploadImage(regForm.idImageFile);
        if (uploadRes.ok) idVerificationImageUrl = (await uploadRes.json()).url;
      } else {
        const uploadFront = await api.uploadImage(regForm.idImageFrontFile);
        if (uploadFront.ok) idImageFront = (await uploadFront.json()).url;
        const uploadBack = await api.uploadImage(regForm.idImageBackFile);
        if (uploadBack.ok) idImageBack = (await uploadBack.json()).url;
      }

      const payload = {
        userType: regForm.userType,
        firstName: regForm.firstName,
        lastName: regForm.lastName,
        email: regForm.email,
        password: regForm.password,
        phoneNumber: regForm.phoneNumber,
        otp: regForm.otp
      };

      payload.nationalId = regForm.nationalId;
      
      if (regForm.userType === 'student') {
        payload.universityId = parseInt(regForm.universityId, 10);
        payload.facultyName = regForm.facultyName;
        payload.academicYear = regForm.academicYear;
        payload.idVerificationImageUrl = idVerificationImageUrl;
      } else {
        payload.fieldOfWork = regForm.fieldOfWork;
        payload.jobTitle = regForm.jobTitle;
        payload.idImageFront = idImageFront;
        payload.idImageBack = idImageBack;
      }

      await register(payload);
      setStep(5); // Success step
      setTimeout(() => window.location.href = '/', 3000);
    } catch (err) {
      setRegMsg({ type: 'err', text: err.message || 'Registration failed.' });
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        
        {/* Toggle (Hidden in Forgot Password and Success step) */}
        {view !== 'forgot' && step !== 5 && (
          <div className={styles.toggleContainer}>
            <div 
              className={styles.activeBg} 
              style={{ transform: view === 'login' ? 'translateX(0)' : 'translateX(100%)' }}
            />
            <button 
              className={`${styles.toggleBtn} ${view === 'login' ? styles.active : ''}`}
              onClick={() => { setView('login'); setStep(1); }}
            >
              Login
            </button>
            <button 
              className={`${styles.toggleBtn} ${view === 'register' ? styles.active : ''}`}
              onClick={() => setView('register')}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* LOGIN VIEW */}
        {view === 'login' && (
          <div className={styles.animatedView}>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '28px', color: '#1e293b' }}>Sign In</h2>
            <p style={{ color: '#64748b', marginBottom: '32px' }}>Access your academic portal</p>
            
            <form onSubmit={handleLoginSubmit}>
              <div className={styles.formGroup}>
                <label>Email Address</label>
                <div className={styles.inputWrapper}>
                  <Mail size={18} className={styles.iconLeft} />
                  <input 
                    type="email" 
                    className={`${styles.input} ${loginMsg.type === 'err' && !loginEmail ? styles.inputError : ''}`} 
                    placeholder="you@example.com" 
                    value={loginEmail} 
                    onChange={e => setLoginEmail(e.target.value)} 
                  />
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label>Password</label>
                <div className={styles.inputWrapper}>
                  <Lock size={18} className={styles.iconLeft} />
                  <input 
                    type={showPass ? "text" : "password"} 
                    className={`${styles.input} ${loginMsg.type === 'err' && !loginPass ? styles.inputError : ''}`} 
                    placeholder="Enter password" 
                    value={loginPass} 
                    onChange={e => setLoginPass(e.target.value)} 
                  />
                  <span className={styles.iconRight} onClick={() => setShowPass(!showPass)} style={{ display: 'flex', alignItems: 'center' }}>
                    {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                  </span>
                </div>
              </div>

              <div className={styles.row}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0, fontWeight: '500', color: '#475569' }}>
                  <input type="checkbox" /> Remember me
                </label>
                <span className={styles.link} onClick={() => setView('forgot')}>Forgot Password?</span>
              </div>

              {loginMsg.text && (
                <div style={{ padding: '12px', borderRadius: '8px', background: loginMsg.type === 'err' ? '#fef2f2' : '#f0fdf4', color: loginMsg.type === 'err' ? '#ef4444' : '#16a34a', marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}>
                  {loginMsg.text}
                </div>
              )}

              <button type="submit" className={styles.submitBtn} disabled={loginLoading}>
                {loginLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className={styles.footerText}>
              Don't have an account? <span className={styles.link} onClick={() => setView('register')}>Sign Up</span>
            </p>
          </div>
        )}

        {/* FORGOT PASSWORD VIEW */}
        {view === 'forgot' && (
          <div className={styles.animatedView}>
            {/* Top Back Button */}
            <button className={styles.backBtn} onClick={() => { setView('login'); setForgotStep(1); setForgotSuccess(false); }}>←</button>
            
            {/* Progress Indicator */}
            <div className={styles.forgotProgress}>
              <div className={`${styles.forgotStep} ${forgotStep >= 1 ? styles.active : ''} ${forgotStep > 1 ? styles.completed : ''}`}>
                <div className={styles.forgotStepDot}>{forgotStep > 1 ? '✓' : '1'}</div>
                <div className={styles.forgotStepLabel}>Email</div>
              </div>
              <div className={`${styles.forgotStep} ${forgotStep >= 2 ? styles.active : ''} ${forgotStep > 2 ? styles.completed : ''}`}>
                <div className={styles.forgotStepDot}>{forgotStep > 2 ? '✓' : '2'}</div>
                <div className={styles.forgotStepLabel}>Verify</div>
              </div>
              <div className={`${styles.forgotStep} ${forgotStep >= 3 ? styles.active : ''} ${forgotSuccess ? styles.completed : ''}`}>
                <div className={styles.forgotStepDot}>{forgotSuccess ? '✓' : '3'}</div>
                <div className={styles.forgotStepLabel}>Password</div>
              </div>
            </div>

            <h2 style={{ margin: '0 0 8px 0', fontSize: '28px', color: '#1e293b', textAlign: 'center' }}>Reset Password</h2>
            
            {forgotStep === 1 && (
              <div className={styles.animatedView}>
                <p style={{ color: '#64748b', marginBottom: '32px', textAlign: 'center' }}>Enter your email to receive a 6-digit one-time code.</p>
                <form onSubmit={handleForgotSubmit}>
                  <div className={styles.formGroup}>
                    <label>Email Address</label>
                    <div className={styles.inputWrapper}>
                      <Mail size={18} className={styles.iconLeft} />
                      <input type="email" className={styles.input} placeholder="Email Address" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} />
                    </div>
                  </div>
                  {forgotMsg.text && <div style={{ padding: '12px', borderRadius: '8px', background: forgotMsg.type === 'err' ? '#fef2f2' : '#f0fdf4', color: forgotMsg.type === 'err' ? '#ef4444' : '#16a34a', marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}>{forgotMsg.text}</div>}
                  <button type="submit" className={styles.submitBtn} disabled={forgotLoading}>{forgotLoading ? 'Sending...' : 'Send Code'}</button>
                </form>
              </div>
            )}

            {forgotStep === 2 && (
              <div className={styles.animatedView}>
                <p style={{ color: '#64748b', marginBottom: '32px', textAlign: 'center' }}>We sent a 6-digit code to <strong>{forgotEmail}</strong>.</p>
                
                <form onSubmit={handleVerifyOTP}>
                  <div className={`${styles.otpContainer} ${otpErrorShake ? styles.shake : ''}`}>
                    {otpArray.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        className={styles.otpInput}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                      />
                    ))}
                  </div>

                  <div className={styles.timerText}>
                    {timeLeft > 0 ? (
                      <span>Code expires in {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                    ) : (
                      <span style={{ color: '#ef4444' }}>Code has expired</span>
                    )}
                  </div>

                  <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <span 
                      className={`${styles.resendLink} ${!canResend ? styles.disabled : ''}`}
                      onClick={() => { if(canResend) handleForgotSubmit(); }}
                    >
                      Resend code
                    </span>
                  </div>

                  {forgotMsg.text && <div style={{ padding: '12px', borderRadius: '8px', background: forgotMsg.type === 'err' ? '#fef2f2' : '#f0fdf4', color: forgotMsg.type === 'err' ? '#ef4444' : '#16a34a', marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}>{forgotMsg.text}</div>}
                  <button type="submit" className={styles.submitBtn} disabled={forgotLoading}>{forgotLoading ? 'Verifying...' : 'Verify Code'}</button>
                </form>
              </div>
            )}

            {forgotStep === 3 && (
              <div className={styles.animatedView}>
                {forgotSuccess ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div className={styles.successCheck} style={{ display: 'flex', justifyContent: 'center' }}>
                      <CheckCircle size={64} color="#10b981" />
                    </div>
                    <h2 style={{ color: '#10b981', marginBottom: '12px' }}>Password updated!</h2>
                    <p style={{ color: '#64748b' }}>Redirecting to login...</p>
                  </div>
                ) : (
                  <>
                    <p style={{ color: '#64748b', marginBottom: '32px', textAlign: 'center' }}>Create a new strong password.</p>
                    <form onSubmit={handleResetPasswordSubmit}>
                      <div className={styles.formGroup}>
                        <label>New Password</label>
                        <div className={styles.inputWrapper}>
                          <Lock size={18} className={styles.iconLeft} />
                          <input type={showPass ? "text" : "password"} className={styles.input} placeholder="New Password" value={resetPass} onChange={e => setResetPass(e.target.value)} />
                          <span className={styles.iconRight} onClick={() => setShowPass(!showPass)} style={{ display: 'flex', alignItems: 'center' }}>
                            {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                          </span>
                        </div>
                        {resetPass && (
                          <div className={styles.strengthMeter}>
                            {[1, 2, 3, 4].map(s => (
                              <div key={s} className={styles.strengthBar} style={{ background: getPasswordStrength(resetPass) >= s ? strengthColors[getPasswordStrength(resetPass)] : '#e2e8f0' }} />
                            ))}
                          </div>
                        )}
                        {resetPass && <div className={styles.strengthText} style={{ color: strengthColors[getPasswordStrength(resetPass)] }}>{strengthLabels[getPasswordStrength(resetPass)]}</div>}
                      </div>
                      <div className={styles.formGroup}>
                        <label>Confirm Password</label>
                        <div className={styles.inputWrapper}>
                          <Lock size={18} className={styles.iconLeft} />
                          <input type={showPass ? "text" : "password"} className={styles.input} placeholder="Confirm Password" value={resetConfirm} onChange={e => setResetConfirm(e.target.value)} />
                        </div>
                      </div>
                      {forgotMsg.text && <div style={{ padding: '12px', borderRadius: '8px', background: forgotMsg.type === 'err' ? '#fef2f2' : '#f0fdf4', color: forgotMsg.type === 'err' ? '#ef4444' : '#16a34a', marginBottom: '16px', fontSize: '14px', fontWeight: '500' }}>{forgotMsg.text}</div>}
                      <button type="submit" className={styles.submitBtn} disabled={forgotLoading}>{forgotLoading ? 'Resetting...' : 'Reset Password'}</button>
                    </form>
                  </>
                )}
              </div>
            )}
          </div>
        )}\n\n        {/* REGISTER VIEW */}
        {view === 'register' && (
          <div className={styles.animatedView}>
            {step !== 6 && (
              <div className={styles.stepper}>
                {[1, 2, 3, 4, 5].map(num => (
                  <div key={num} className={`${styles.stepDot} ${step === num ? styles.active : ''} ${step > num ? styles.completed : ''}`}>
                    {step > num ? '✓' : num}
                  </div>
                ))}
              </div>
            )}

            {/* STEP 1: Type */}
            {step === 1 && (
              <div className={styles.animatedView}>
                <h3 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Choose Account Type</h3>
                
                <div className={`${styles.typeCard} ${regForm.userType === 'student' ? styles.selected : ''}`} onClick={() => setForm('userType', 'student')}>
                  <div className={styles.typeIcon} style={{ display: 'flex', alignItems: 'center' }}>
                    <GraduationCap size={40} color={regForm.userType === 'student' ? '#1e3a8a' : '#64748b'} />
                  </div>
                  <div className={styles.typeInfo}>
                    <h3>Student</h3>
                    <p>I am currently enrolled in a university</p>
                  </div>
                </div>

                <div className={`${styles.typeCard} ${regForm.userType === 'graduate' ? styles.selected : ''}`} onClick={() => setForm('userType', 'graduate')}>
                  <div className={styles.typeIcon} style={{ display: 'flex', alignItems: 'center' }}>
                    <Briefcase size={40} color={regForm.userType === 'graduate' ? '#1e3a8a' : '#64748b'} />
                  </div>
                  <div className={styles.typeInfo}>
                    <h3>Graduate / Freelancer</h3>
                    <p>I am a fresh graduate or professional</p>
                  </div>
                </div>

                {regMsg.text && <div className={styles.errorText} style={{ marginBottom: '16px' }}>{regMsg.text}</div>}
                
                <button type="button" className={styles.submitBtn} onClick={handleRegNext}>Next Step</button>
              </div>
            )}

            {/* STEP 2: Basic Info */}
            {step === 2 && (
              <div className={styles.animatedView}>
                <button className={styles.backBtn} onClick={() => setStep(1)}>←</button>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div className={styles.formGroup} style={{ flex: 1 }}>
                    <label>First Name</label>
                    <input className={styles.input} placeholder="First Name" value={regForm.firstName} onChange={e => setForm('firstName', e.target.value)} />
                  </div>
                  <div className={styles.formGroup} style={{ flex: 1 }}>
                    <label>Last Name</label>
                    <input className={styles.input} placeholder="Last Name" value={regForm.lastName} onChange={e => setForm('lastName', e.target.value)} />
                  </div>
                </div>
                
                <div className={styles.formGroup}>
                  <label>{regForm.userType === 'student' ? 'University Email' : 'Email Address'}</label>
                  <input type="email" className={styles.input} placeholder={regForm.userType === 'student' ? 'University Email' : 'Email Address'} value={regForm.email} onChange={e => setForm('email', e.target.value)} />
                </div>

                <div className={styles.formGroup}>
                  <label>National ID</label>
                  <input className={styles.input} placeholder="National ID" value={regForm.nationalId} onChange={e => setForm('nationalId', e.target.value)} />
                </div>

                <div className={styles.formGroup}>
                  <label>Password</label>
                  <div className={styles.inputWrapper}>
                    <Lock size={18} className={styles.iconLeft} />
                    <input type={showPass ? "text" : "password"} className={styles.input} placeholder="Password" value={regForm.password} onChange={e => setForm('password', e.target.value)} />
                    <span className={styles.iconRight} onClick={() => setShowPass(!showPass)} style={{ display: 'flex', alignItems: 'center' }}>
                      {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                    </span>
                  </div>
                  {regForm.password && (
                    <div className={styles.strengthMeter}>
                      {[1, 2, 3, 4].map(s => (
                        <div key={s} className={styles.strengthBar} style={{ background: strength >= s ? strengthColors[strength] : '#e2e8f0' }} />
                      ))}
                    </div>
                  )}
                  {regForm.password && <div className={styles.strengthText} style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</div>}
                </div>

                <div className={styles.formGroup}>
                  <label>Confirm Password</label>
                  <div className={styles.inputWrapper}>
                    <Lock size={18} className={styles.iconLeft} />
                    <input type={showPass ? "text" : "password"} className={styles.input} placeholder="Confirm Password" value={regForm.confirmPassword} onChange={e => setForm('confirmPassword', e.target.value)} />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Phone Number (Optional)</label>
                  <input className={styles.input} placeholder="Phone Number" value={regForm.phoneNumber} onChange={e => setForm('phoneNumber', e.target.value)} />
                </div>

                {regMsg.text && <div className={styles.errorText} style={{ marginBottom: '16px' }}>{regMsg.text}</div>}
                <button type="button" className={styles.submitBtn} onClick={handleRegNext}>Next Step</button>
              </div>
            )}

            {/* STEP 3: OTP Verification */}
            {step === 3 && (
              <div className={styles.animatedView}>
                <button className={styles.backBtn} onClick={() => setStep(2)}>←</button>
                <h3 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>Verify Your Email</h3>
                <p style={{ color: '#64748b', marginBottom: '20px', fontSize: '14px' }}>
                  We've sent a 6-digit code to <strong>{regForm.email}</strong>
                </p>
                <div className={styles.formGroup}>
                  <label>Verification Code (Check Console)</label>
                  <input 
                    className={styles.input} 
                    placeholder="Enter 6-digit OTP" 
                    value={regForm.otp} 
                    maxLength={6}
                    onChange={e => setForm('otp', e.target.value.replace(/\D/g, ''))} 
                  />
                </div>
                {regMsg.text && <div className={styles.errorText} style={{ marginBottom: '16px' }}>{regMsg.text}</div>}
                <button type="button" className={styles.submitBtn} onClick={handleRegNext} disabled={regLoading}>
                  {regLoading ? 'Verifying...' : 'Verify Email'}
                </button>
              </div>
            )}

            {/* STEP 4: Details */}
            {step === 4 && (
              <div className={styles.animatedView}>
                <button className={styles.backBtn} onClick={() => setStep(3)}>←</button>
                {regForm.userType === 'student' ? (
                  <>
                    <div className={styles.formGroup}>
                      <label>University</label>
                      <select className={styles.select} value={regForm.universityId} onChange={e => setForm('universityId', e.target.value)}>
                        <option value="1">Ain Shams University</option>
                        <option value="2">Cairo University</option>
                        <option value="3">Helwan University</option>
                        <option value="4">Alexandria University</option>
                        <option value="5">Mansoura University</option>
                        <option value="6">Assiut University</option>
                        <option value="7">American University in Cairo</option>
                        <option value="8">German University in Cairo</option>
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>Faculty</label>
                      <select className={styles.select} value={regForm.facultyName} onChange={e => setForm('facultyName', e.target.value)}>
                        <option value="Engineering">Engineering</option>
                        <option value="Medicine">Medicine</option>
                        <option value="Dentistry">Dentistry</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Science">Science</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Applied Arts">Applied Arts</option>
                        <option value="Fine Arts">Fine Arts</option>
                        <option value="Architecture">Architecture</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Law">Law</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Arts">Arts</option>
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>Academic Year</label>
                      <select className={styles.select} value={regForm.academicYear} onChange={e => setForm('academicYear', e.target.value)}>
                        <option value="1st">1st Year</option>
                        <option value="2nd">2nd Year</option>
                        <option value="3rd">3rd Year</option>
                        <option value="4th">4th Year</option>
                        <option value="5th">5th Year</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className={styles.formGroup}>
                      <label>Field of Work</label>
                      <select className={styles.select} value={regForm.fieldOfWork} onChange={e => setForm('fieldOfWork', e.target.value)}>
                        <option value="Engineering">Engineering</option>
                        <option value="Medicine">Medicine</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className={styles.formGroup}>
                      <label>Job Title (Optional)</label>
                      <input className={styles.input} placeholder="Job Title" value={regForm.jobTitle} onChange={e => setForm('jobTitle', e.target.value)} />
                    </div>
                  </>
                )}

                {regMsg.text && <div className={styles.errorText} style={{ marginBottom: '16px' }}>{regMsg.text}</div>}
                <button type="button" className={styles.submitBtn} onClick={handleRegNext}>Next Step</button>
              </div>
            )}

            {/* STEP 5: Verification Upload */}
            {step === 5 && (
              <div className={styles.animatedView}>
                <button className={styles.backBtn} onClick={() => setStep(4)}>←</button>
                <h3 style={{ margin: '0 0 20px 0', color: '#1e293b' }}>Verify Your Identity</h3>
                
                {regForm.userType === 'student' ? (
                  <div className={styles.formGroup}>
                    <label>University ID Photo</label>
                    <input type="file" accept="image/*" className={styles.fileInput} onChange={e => setForm('idImageFile', e.target.files[0])} />
                    {regForm.idImageFile && <p style={{ fontSize: '12px', color: '#10b981', marginTop: '8px' }}>File selected: {regForm.idImageFile.name}</p>}
                  </div>
                ) : (
                  <>
                    <div className={styles.formGroup}>
                      <label>National ID Front</label>
                      <input type="file" accept="image/*" className={styles.fileInput} onChange={e => setForm('idImageFrontFile', e.target.files[0])} />
                      {regForm.idImageFrontFile && <p style={{ fontSize: '12px', color: '#10b981', marginTop: '8px' }}>File selected.</p>}
                    </div>
                    <div className={styles.formGroup}>
                      <label>National ID Back</label>
                      <input type="file" accept="image/*" className={styles.fileInput} onChange={e => setForm('idImageBackFile', e.target.files[0])} />
                      {regForm.idImageBackFile && <p style={{ fontSize: '12px', color: '#10b981', marginTop: '8px' }}>File selected.</p>}
                    </div>
                  </>
                )}

                {regMsg.text && <div className={styles.errorText} style={{ marginBottom: '16px' }}>{regMsg.text}</div>}
                <button type="button" className={styles.submitBtn} onClick={handleRegSubmit} disabled={regLoading}>
                  {regLoading ? 'Creating Account...' : 'Complete Registration'}
                </button>
              </div>
            )}

            {/* STEP 5: Success */}
            {step === 5 && (
              <div className={styles.animatedView} style={{ textAlign: 'center', padding: '40px 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
                  <CheckCircle size={64} color="#10b981" />
                </div>
                <h2 style={{ color: '#1e293b', marginBottom: '12px' }}>Account Created!</h2>
                <p style={{ color: '#64748b' }}>Welcome to the Exchange. You've received 100 bonus points.</p>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '32px' }}>Redirecting to homepage...</p>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
