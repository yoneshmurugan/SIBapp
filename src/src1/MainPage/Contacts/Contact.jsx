import React, { useState } from "react";
import "./ContactForm.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    business: "",
    message: ""
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle"); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState("");

  const validateEmail = (emailStr) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(emailStr.trim());
  };

  const validatePhone = (phoneStr) => {
    const clean = phoneStr.replace(/[\s\-()]/g, "");
    // Indian 10-digit mobile number with optional +91 or 0 prefix
    const indianRegex = /^(?:\+?91|0)?[6-9]\d{9}$/;
    // International phone number with country code (10 to 15 digits)
    const intlRegex = /^\+?[1-9]\d{9,14}$/;
    return indianRegex.test(clean) || intlRegex.test(clean);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;

    if (name === "phone") {
      // Allow only digits, +, -, spaces, and parentheses
      finalValue = value.replace(/[^0-9+\s\-()]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    // Clear error for this field as user types
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Please enter your full name.";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Full name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!validateEmail(formData.email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      errors.phone = "Please enter your phone number.";
    } else if (!validatePhone(formData.phone)) {
      errors.phone = "Please enter a valid 10-digit mobile number.";
    }

    if (!formData.message.trim()) {
      errors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 5) {
      errors.message = "Message must be at least 5 characters.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus("error");
      const firstError = Object.values(errors)[0];
      setErrorMessage(firstError);
      return;
    }

    setFieldErrors({});
    setStatus("loading");
    setErrorMessage("");

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_SERVER || "";
      const response = await fetch(`${backendUrl}/public/contact-us`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMessage(data.error || "Failed to send message. Please try again later.");
      }
    } catch (err) {
      console.error("Contact form submission error:", err);
      setStatus("error");
      setErrorMessage("Network error. Please check your connection and try again.");
    }
  };

  return (
    <section id="contact" className="sib-contact-section">
        <div className="sib-container">
          
          {/* Section Header */}
          <header className="sib-header">
            <span className="sib-tag">Get In Touch</span>
            <h2 className="sib-title">Connect With SIB</h2>
            <p className="sib-subtitle">
              Have questions? Join our thriving community of business leaders today.
            </p>
          </header>

          <div className="sib-content-grid">
            
            {/* Left Column: Contact Information */}
            <div className="sib-info-column">
              
              {/* Location Card */}
              <a
                href="https://maps.app.goo.gl/oQvWDiGHgVvDCnvWA?g_st=ipc"
                target="_blank"
                rel="noopener noreferrer"
                className="sib-card info-card"
              >
                <div className="icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Visit Office</h4>
                  <address>
                    Erode, Tamil Nadu
                  </address>
                </div>
              </a>

              {/* Phone Card */}
              <div className="sib-card info-card">
                <div className="icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </div>
                <div className="info-text">
                  <h4>Call Us</h4>
                  <a href="tel:+919842761144" className="link-hover">+91 9842761144</a>
                </div>
              </div>

              {/* Email Card */}
              <div className="sib-card info-card">
                <div className="icon-wrapper">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </div>
                <div className="info-text" style={{ minWidth: 0 }}>
                  <h4>Email Us</h4>
                  <a 
                    href="mailto:senguntharinbusinesserode@gmail.com" 
                    className="link-hover" 
                    style={{ wordBreak: 'break-all', fontSize: '0.88rem' }}
                  >
                    senguntharinbusinesserode@gmail.com
                  </a>
                </div>
              </div>

              {/* Follow Us Card */}
              <div className="sib-card social-follow-card">
                <div className="social-follow-header">
                  <h4>Follow Us</h4>
                  <p>Stay updated with member stories, events & business reels.</p>
                </div>

                <div className="social-links-list">
                  {/* Instagram */}
                  <a
                    href="https://www.instagram.com/sengunthar_in_business/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="Follow SIB on Instagram"
                  >
                    <div className="social-btn-left">
                      <div className="social-btn-icon instagram">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                        </svg>
                      </div>
                      <div className="social-btn-text">
                        <h5>Instagram</h5>
                        <span>@sengunthar_in_business</span>
                      </div>
                    </div>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="social-arrow-icon">
                      <path d="M7 17l9.2-9.2M17 17V8H8" />
                    </svg>
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/profile.php?id=61584546941155&sk=reels_tab"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-btn"
                    aria-label="Follow SIB on Facebook"
                  >
                    <div className="social-btn-left">
                      <div className="social-btn-icon facebook">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                      </div>
                      <div className="social-btn-text">
                        <h5>Facebook</h5>
                        <span>Sengunthar In Business</span>
                      </div>
                    </div>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="social-arrow-icon">
                      <path d="M7 17l9.2-9.2M17 17V8H8" />
                    </svg>
                  </a>
                </div>
              </div>

            </div>

            {/* Right Column: Native SIB Contact Form */}
            <div className="sib-card contact-form-card">
              {status === "success" ? (
                <div className="form-success-state">
                  <div className="success-icon-wrapper">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h3>Message Sent Successfully!</h3>
                  <p>
                    Thank you for reaching out to Sengunthar In Business. Your message has been forwarded to our leadership team. We will get in touch with you shortly.
                  </p>
                  <button 
                    type="button" 
                    onClick={() => {
                      setStatus("idle");
                      setFormData({ name: "", email: "", phone: "", business: "", message: "" });
                    }}
                    className="sib-btn-secondary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-header-internal">
                    <h3>Send a Message</h3>
                    <p>Fill out the form below and our team will get back to you shortly.</p>
                  </div>

                  {status === "error" && (
                    <div className="form-alert error">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{errorMessage || "Failed to send message. Please try again."}</span>
                    </div>
                  )}

                  <div className="form-grid-row">
                    <div className="form-group">
                      <label htmlFor="name">
                        Full Name <span className="required-star">*</span>
                      </label>
                      <input 
                        type="text" 
                        id="name" 
                        name="name" 
                        value={formData.name}
                        onChange={handleChange}
                        className={`form-input ${fieldErrors.name ? "has-error" : ""}`}
                        placeholder="Enter your full name" 
                        required 
                      />
                      {fieldErrors.name && (
                        <span className="field-error-text">{fieldErrors.name}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">
                        Email Address <span className="required-star">*</span>
                      </label>
                      <input 
                        type="email" 
                        id="email" 
                        name="email" 
                        value={formData.email}
                        onChange={handleChange}
                        className={`form-input ${fieldErrors.email ? "has-error" : ""}`}
                        placeholder="Enter your email address" 
                        required 
                      />
                      {fieldErrors.email && (
                        <span className="field-error-text">{fieldErrors.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-grid-row">
                    <div className="form-group">
                      <label htmlFor="phone">
                        Phone Number <span className="required-star">*</span>
                      </label>
                      <input 
                        type="tel" 
                        id="phone" 
                        name="phone" 
                        value={formData.phone}
                        onChange={handleChange}
                        className={`form-input ${fieldErrors.phone ? "has-error" : ""}`}
                        placeholder="Enter 10-digit mobile number" 
                        required 
                      />
                      {fieldErrors.phone && (
                        <span className="field-error-text">{fieldErrors.phone}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="business">Business Name (Optional)</label>
                      <input 
                        type="text" 
                        id="business" 
                        name="business" 
                        value={formData.business}
                        onChange={handleChange}
                        className="form-input" 
                        placeholder="Enter your business name" 
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">
                      Message <span className="required-star">*</span>
                    </label>
                    <textarea 
                      id="message" 
                      name="message" 
                      value={formData.message}
                      onChange={handleChange}
                      className={`form-input ${fieldErrors.message ? "has-error" : ""}`}
                      rows="4" 
                      placeholder="Write your message here..." 
                      required 
                    />
                    {fieldErrors.message && (
                      <span className="field-error-text">{fieldErrors.message}</span>
                    )}
                  </div>

                  <button 
                    type="submit" 
                    className="sib-btn-primary" 
                    disabled={status === "loading"}
                  >
                    {status === "loading" ? (
                      <>
                        <svg className="spinner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" />
                        </svg>
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13" />
                          <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>
  );
}

export default Contact;
