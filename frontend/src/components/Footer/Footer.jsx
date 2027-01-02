import React from "react";
import "./Footer.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Footer = () => {
  return (
    <footer className="footer" id="footer">
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={assets.logo} alt="Lazeez" />
          <p>
            Every dish we serve is prepared with passion and attention to detail. From fresh
            ingredients to authentic flavors, Lazeez delivers dining experiences right to your door.
          </p>
          <div className="footer-social-icons">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <img src={assets.facebook_icon} alt="Facebook" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
              <img src={assets.twitter_icon} alt="Twitter" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <img src={assets.linkedin_icon} alt="LinkedIn" />
            </a>
          </div>
        </div>
        <div className="footer-content-center">
          <h2>Explore</h2>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/restaurants">Popular Restaurants</Link>
            </li>
            <li>
              <Link to="/search">Search & Filters</Link>
            </li>
            <li>
              <Link to="/myorders">Track Orders</Link>
            </li>
            <li>
              <Link to="/cart">Your Cart</Link>
            </li>
          </ul>
        </div>
        <div className="footer-content-right">
          <h2>Get in touch</h2>
          <ul>
            <li>
              <a href="tel:+911800123456">+91 1800-123-456</a>
            </li>
            <li>
              <a href="mailto:contact@Lazeez.com">contact@Lazeez.com</a>
            </li>
            <li>
              <button
                type="button"
                className="footer-support-btn"
                onClick={() =>
                  toast.info("Lazeez 24x7 Support: Write to contact@Lazeez.com for help.")
                }
              >
                24×7 Customer Support
              </button>
            </li>
          </ul>
        </div>
      </div>
      <hr />
      <p className="footer-copyright">
        Copyright 2027 @ Lazeez.com - All Rights Reserved.
      </p>
    </footer>
  );
};

export default Footer;
