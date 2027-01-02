import React from "react";
import "./AppDownload.css";
import { assets } from "../../assets/frontend_assets/assets";
import { toast } from "react-toastify";

const AppDownload = () => {
  return (
    <section className="app-download" id="app-download">
      <p>
        For Better Experience Download <br />
        Lazeez App
      </p>
      <div className="app-download-platforms">
        <button
          type="button"
          className="app-store-btn"
          onClick={() => toast.info("Lazeez Android App launching soon on Google Play!")}
        >
          <img src={assets.play_store} alt="Get it on Google Play" />
        </button>
        <button
          type="button"
          className="app-store-btn"
          onClick={() => toast.info("Lazeez iOS App launching soon on the App Store!")}
        >
          <img src={assets.app_store} alt="Download on the App Store" />
        </button>
      </div>
    </section>
  );
};

export default AppDownload;
