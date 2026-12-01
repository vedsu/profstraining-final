import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";



const Dashboard = () => {
  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Map database timezone labels to IANA timezone names (ET handles EST/EDT automatically).
  const timezoneMap = {
    EST: "America/New_York",
    EDT: "America/New_York",
    ET: "America/New_York",
    CST: "America/Chicago",
    CDT: "America/Chicago",
    CT: "America/Chicago",
    MST: "America/Denver",
    MDT: "America/Denver",
    MT: "America/Denver",
    PST: "America/Los_Angeles",
    PDT: "America/Los_Angeles",
    PT: "America/Los_Angeles",
    IST: "Asia/Kolkata",
  };

  // Convert conference_date + time/minute/ampm in the event timezone to a JS Date.
  const getWebinarDateTime = (item) => {
    if (!item?.conference_date || item.time == null) return null;

    const dateMatch = String(item.conference_date).match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})/
    );
    if (!dateMatch) return null;

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    let hour = Number(item.time);
    const minute = Number(item.minute ?? 0);
    const ampm = String(item.ampm || "").trim().toUpperCase();

    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;
    if (ampm === "PM" && hour < 12) hour += 12;
    if (ampm === "AM" && hour === 12) hour = 0;

    const timezoneKey = String(item.timezone || "ET").trim().toUpperCase();
    const timezone = timezoneMap[timezoneKey] || "America/New_York";

    try {
      // Iteratively resolve the wall-clock time in the selected timezone, including DST.
      const targetWallTime = Date.UTC(year, month - 1, day, hour, minute, 0);
      let timestamp = targetWallTime;

      for (let i = 0; i < 3; i += 1) {
        const parts = new Intl.DateTimeFormat("en-US", {
          timeZone: timezone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        }).formatToParts(new Date(timestamp));

        const values = {};
        parts.forEach((part) => {
          if (part.type !== "literal") values[part.type] = part.value;
        });

        const representedWallTime = Date.UTC(
          Number(values.year),
          Number(values.month) - 1,
          Number(values.day),
          Number(values.hour),
          Number(values.minute),
          Number(values.second)
        );

        timestamp += targetWallTime - representedWallTime;
      }

      const result = new Date(timestamp);
      return Number.isNaN(result.getTime()) ? null : result;
    } catch (error) {
      console.error("WEBINAR TIMEZONE ERROR:", error);
      return null;
    }
  };

  const hasPurchasedOption = (item, ...optionNames) => {
    if (!Array.isArray(item?.options)) return false;

    const accepted = optionNames.map((name) =>
      String(name).trim().toLowerCase()
    );

    return item.options.some((option) =>
      accepted.includes(String(option?.option_name || "").trim().toLowerCase())
    );
  };

  const isPresentationAvailable = (item) =>
    Number(item.payment_status) === 1 &&
    hasPurchasedOption(item, "Presentation", "Presentation PDF") &&
    Boolean(item.presentation_link);

  const isLiveAvailable = (item) => {
    if (
      Number(item.payment_status) !== 1 ||
      !hasPurchasedOption(item, "Live Session", "Live") ||
      !item.live_link
    ) return false;

    const start = getWebinarDateTime(item);
    if (!start) return false;

    const from = start.getTime() - 12 * 60 * 60 * 1000;
    const until = start.getTime() + 6 * 60 * 60 * 1000;
    return currentTime.getTime() >= from && currentTime.getTime() <= until;
  };

  const isRecordingResourceAvailable = (item, optionNames, linkField) => {
    if (
      Number(item.payment_status) !== 1 ||
      !hasPurchasedOption(item, ...optionNames) ||
      !item[linkField]
    ) return false;

    const start = getWebinarDateTime(item);
    if (!start) return false;

    const availableFrom = start.getTime() + 24 * 60 * 60 * 1000;
    const availableUntil = start.getTime() + 90 * 24 * 60 * 60 * 1000;

    return currentTime.getTime() >= availableFrom &&
      currentTime.getTime() <= availableUntil;
  };

  const isRecordingAvailable = (item) =>
    isRecordingResourceAvailable(item, ["Recording", "Recording Access"], "recording_link");

  const isDigitalDownloadAvailable = (item) =>
    isRecordingResourceAvailable(item, ["Digital Download", "Digital Download Access"], "digital_download");

  const isTranscriptAvailable = (item) =>
    isRecordingResourceAvailable(item, ["Transcript", "Transcript PDF"], "transcript_link");


  const userInfo = JSON.parse(
    sessionStorage.getItem("USERINFO") || "{}"
  );

  const [profileOpen, setProfileOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [recommendOpen, setRecommendOpen] = useState(false);

  const [webinars, setWebinars] = useState([]);
  const [newsletters, setNewsletters] = useState([]);
  const [historyPurchased, setHistoryPurchased] = useState([]);
  const [historyPending, setHistoryPending] = useState([]);
  const [newsletterPurchased, setNewsletterPurchased] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userInfo.email) {
		
      navigate("/login-register");
	  
      return;
    }
	
    fetchDashboard();
	
  }, []);


const fetchDashboard = async () => {
	
  try {
	  
    const token = sessionStorage.getItem("AUTH_TOKEN");

    const res = await axios.get(
      `${API_URL}/customer-dashboard?website=${WEBSITE}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    console.log("Dashboard API Response:", res.data);

    const data = res.data;

    setWebinars(Array.isArray(data.webinars) ? data.webinars : []);
	
    setHistoryPending(
      Array.isArray(data.history_pending) ? data.history_pending : []
    );
	
    setHistoryPurchased(
      Array.isArray(data.history_purchased) ? data.history_purchased : []
    );
	
    setNewsletters(
      Array.isArray(data.newsletters) ? data.newsletters : []
    );
	
    setNewsletterPurchased(
      Array.isArray(data.newsletter_purchased)
        ? data.newsletter_purchased
        : []
    );
	
  } catch (err) {
	  
    console.error(
      "Dashboard fetch error:",
      err.response?.status,
      err.response?.data || err.message
    );
	
  } finally {
	  
    setLoading(false);
	
  }
};


  const logout = () => {
    sessionStorage.clear();
    navigate("/");
  };
console.log(newsletters);
  return (
    <div className="container-fluid py-4">
      <div className="row">

        {/* Left Section — Purchased Webinars */}
        <div className="col-lg-8">

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h3 className="fw-bold">INSTRUCTIONS :</h3>
              <ol className="mt-3">
                <li>Live: Access starts 24 hours before the session.</li>
                <li>Recording, Digital Download & Transcript: Available 24–48 hours after the live session.</li>
                <li>Transcript will be provided alongside purchases.</li>
              </ol>
            </div>
          </div>

          {loading ? (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "350px" }}>
              <h4>Loading...</h4>
            </div>
          ) : webinars.length === 0 && newsletters.length === 0 ? (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "350px" }}>
              <h4>No purchased webinars or newsletters to show.</h4>
            </div>
          ) : (
            <>
           

{webinars.map((item, idx) => {
  const options = Array.isArray(item.options) ? item.options : [];

  const hasPurchased = (...names) =>
    options.some((option) =>
      names.some(
        (name) =>
          String(option.option_name || "").trim().toLowerCase() ===
          name.toLowerCase()
      )
    );

	const paid = Number(item.payment_status) === 1;
  return (
    <div
      key={`${item.order_id}-${item.webinar_id}-${idx}`}
      className="card shadow-sm mb-3"
    >
      <div className="card-body">
        <h5 className="fw-bold">{item.webinar}</h5>

       {paid && options.length > 0 && (
		  <div className="mb-3">
			<strong>Purchased Training Options: </strong>
			{options.map((option, i) => (
			  <React.Fragment key={i}>
				{i > 0 && " | "}
				{option.option_name}
			  </React.Fragment>
			))}
		  </div>
		)}

        {!paid && (
          <p className="text-warning fw-semibold">
            Payment Pending
          </p>
        )}

        <p className="mb-1">
          <strong>Date:</strong> {item.conference_date || "—"}
          {" | "}
          <strong>Time:</strong>{" "}
          {item.time || "—"}:{String(item.minute ?? 0).padStart(2, "0")}{" "}
          {item.ampm || ""} {item.timezone || ""}
        </p>

        {/* Presentation: below the date, visible even for pending orders */}
		{/* Presentation: always show if the database link exists */}
			{item.presentation_link && (
			  <a
				href={item.presentation_link}
				target="_blank"
				rel="noopener noreferrer"
				className="btn btn-sm btn-outline-success"
			  >
				Presentation
			  </a>
			)}

			{/* Live: 12 hours before until 6 hours after */}
			{isLiveAvailable(item) && (
				<a
				  href={item.live_link}
				  target="_blank"
				  rel="noreferrer"
				  className="btn btn-sm btn-primary"
				>
				  Join Live
				</a>
			  )}

			{/* Recording: 24 hours after until day 90 */}
			{isRecordingAvailable(item) && (
				<a
				  href={item.recording_link}
				  target="_blank"
				  rel="noreferrer"
				  className="btn btn-sm btn-outline-primary"
				>
				  Recording
				</a>
			  )}

			{/* Digital Download: same availability window */}
			{isDigitalDownloadAvailable(item) && (
				<a
				  href={item.digital_download}
				  target="_blank"
				  rel="noreferrer"
				  className="btn btn-sm btn-outline-primary"
				>
				  Digital Download
				</a>
			  )}

			{/* Transcript: same availability window */}
			{isTranscriptAvailable(item) && (
				<a
				  href={item.transcript_link}
				  target="_blank"
				  rel="noreferrer"
				  className="btn btn-sm btn-outline-primary"
				>
				  Transcript
				</a>
			  )}

			{/* Invoice only for paid orders when an invoice URL exists */}
			{paid && item.invoice && (
			  <a
				href={item.invoice}
				target="_blank"
				rel="noreferrer"
				className="btn btn-sm btn-outline-secondary"
			  >
				Invoice
			  </a>
			)}
				  </div>
				</div>
			  );
			})}


			
              {newsletters.map((item, idx) => (
			
                <div key={`nl-${idx}`} className="card shadow-sm mb-3">
                  <div className="card-body">
                    <h5 className="fw-bold">{item.newsletter}</h5>
                    <p className="mb-1"><strong>Published:</strong> {item.published_date}</p>
                    <div className="mt-2 d-flex gap-2 flex-wrap">
					
                      {item.newsletter_doc && (
                        <a href={item.newsletter_doc} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary">
                          Download Newsletter
                        </a>
                      )}
					  
                      {item.document && (
                        <a href={item.document} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary">
                          Invoice
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

        </div>

        {/* Right Section — Profile, History, Recommendations */}
        <div className="col-lg-4">

          {/* Profile */}
          <div className="card mb-3">
            <div
              className="card-header d-flex justify-content-between"
              style={{ cursor: "pointer" }}
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <strong>Profile</strong>
              <span>{profileOpen ? "−" : "+"}</span>
            </div>
            {profileOpen && (
              <div className="card-body">
                <p><strong>Name:</strong> {userInfo.name}</p>
                <p><strong>Email:</strong> {userInfo.email}</p>
                <p><strong>Contact:</strong> {userInfo.contact}</p>
              </div>
            )}
          </div>

          {/* History */}
          <div className="card mb-3">
            <div
              className="card-header d-flex justify-content-between"
              style={{ cursor: "pointer" }}
              onClick={() => setHistoryOpen(!historyOpen)}
            >
              <strong>History</strong>
              <span>{historyOpen ? "−" : "+"}</span>
            </div>
			
            {historyOpen && (
              <div className="card-body">
                {newsletterPurchased.length > 0 && (
                  <>
                    <h6 className="fw-bold">Purchased Newsletter(s)</h6>
                    <ul className="list-unstyled">
                      {newsletterPurchased.map((nl, i) => (
                        <li key={i} className="mb-1">◈ {nl}</li>
                      ))}
                    </ul>
                  </>
                )}
				
                {historyPurchased.length > 0 && (
                  <>
                    <h6 className="fw-bold mt-3">Purchased Webinar(s)</h6>
                    <ul className="list-unstyled">
                      {historyPurchased.map((w, i) => (
                        <li key={i} className="mb-1">◈ {w}</li>
                      ))}
                    </ul>
                  </>
                )}
				
                {historyPending.length > 0 && (
                  <>
                    <h6 className="fw-bold mt-3">Pending Webinar(s)</h6>
                    <ul className="list-unstyled">
                      {historyPending.map((w, i) => (
                        <li key={i} className="mb-1">◈ {w}</li>
                      ))}
                    </ul>
                  </>
                )}

                {newsletterPurchased.length === 0 &&
                  historyPurchased.length === 0 &&
                  historyPending.length === 0 && (
                  <div className="text-center py-3">Nothing to show here.</div>
                )}
              </div>
            )}
          </div>

        

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
