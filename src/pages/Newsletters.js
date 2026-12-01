import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function Newsletters() {
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_URL}/newsletters-list?website=${WEBSITE}`)
      .then((res) => {
        // API response format: { status: true, data: [...] }
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setNewsletters(list);
      })
      .catch((err) => {
        console.error("Newsletters API error:", err.response?.data || err.message);
        setNewsletters([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Resolve relative API upload paths to a usable URL.
  const getAssetUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;

    // API_URL may end with /api; upload paths are served from the backend root.
    const backendRoot = API_URL.replace(/\/api\/?$/i, "").replace(/\/+$/, "");
    return `${backendRoot}/${String(path).replace(/^\/+/, "")}`;
  };

  return (
    <>
      <section className="section-top">
        <div className="container">
          <div className="col-lg-10 offset-lg-1 text-center">
            <div
              className="section-top-title wow fadeInRight"
              data-wow-duration="1s"
              data-wow-delay="0.3s"
              data-wow-offset="0"
            >
              <h1>Newsletters</h1>
              <ul>
                <li><Link to="/">Home</Link></li>
                <li> / Newsletters</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .newsletter-card {
          position: relative;
          overflow: hidden;
          border-radius: 12px;
          margin-bottom: 25px;
        }
        .newsletter-img {
          width: 100%;
          height: 350px;
          object-fit: cover;
          display: block;
        }
        .newsletter-overlay {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 25px;
          background: linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.5), transparent);
        }
        .newsletter-date {
          display: inline-block;
          background: rgba(0,0,0,0.7);
          color: #fff;
          padding: 6px 12px;
          border-radius: 5px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .newsletter-title {
          color: #fff;
          font-size: 28px;
          font-weight: 700;
          line-height: 1.4;
          margin: 0;
        }
        .newsletter-link { text-decoration: none; }
      `}</style>

      <section id="blog" className="blog_area section-padding">
        <div className="container">
          <div className="row">
            {loading ? (
              <div className="col-12 text-center py-5"><h4>Loading newsletters...</h4></div>
            ) : newsletters.length === 0 ? (
              <div className="col-12 text-center py-5">No newsletters found.</div>
            ) : (
              newsletters.map((item) => (
                <div className="col-lg-6 col-md-6 col-sm-12" key={item.slug_url}>
                  <Link to={`/newsletter/${item.slug_url}`} className="newsletter-link">
                    <div className="newsletter-card">
                      {item.img_path && (
                        <img
                          src={getAssetUrl(item.img_path)}
                          alt={item.heading || "Newsletter"}
                          className="newsletter-img"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}

                      <div className="newsletter-overlay">
                        {item.publish_date && (
                          <div className="newsletter-date">
                            <i className="fa fa-calendar"></i>{" "}
                            {new Date(`${item.publish_date}T00:00:00`).toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </div>
                        )}

                        <h3 className="newsletter-title">{item.heading}</h3>
                      </div>
                    </div>
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default Newsletters;
