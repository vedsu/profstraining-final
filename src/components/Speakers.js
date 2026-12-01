
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE, IMAGE_URL } from "../config";

function Speakers() {
  const cacheKey = `speakers_${WEBSITE}`;

  const [speakers, setSpeakers] = useState(() => {
    try {
      const cachedData = sessionStorage.getItem(cacheKey);
      return cachedData ? JSON.parse(cachedData) : [];
    } catch (error) {
      return [];
    }
  });

  const [hasLoaded, setHasLoaded] = useState(() => {
    try {
      return sessionStorage.getItem(cacheKey) !== null;
    } catch (error) {
      return false;
    }
  });

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/all-speaker-list?Website=${WEBSITE}`)
      .then((res) => {
        if (!isMounted) return;

        const speakerData = res.data?.data;

        if (Array.isArray(speakerData)) {
          const activeSpeakers = speakerData.filter(
            (item) => Number(item.status) === 1
          );

          setSpeakers(activeSpeakers);

          try {
            sessionStorage.setItem(
              cacheKey,
              JSON.stringify(activeSpeakers)
            );
          } catch (error) {
            console.error("Unable to cache speakers:", error);
          }
        } else {
          setSpeakers([]);
        }
      })
      .catch((err) => {
        console.error("Speakers API Error:", err);

        // Keep cached speakers if the API fails.
        try {
          const cachedData = sessionStorage.getItem(cacheKey);

          if (!cachedData && isMounted) {
            setSpeakers([]);
          }
        } catch (error) {
          console.error("Unable to read speakers cache:", error);
        }
      })
      .finally(() => {
        if (isMounted) {
          setHasLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <style>{`
        .single_blog {
          margin-bottom: 0;
        }
      `}</style>

      <Helmet>
        <title>Industry Expert Speakers | Profs Training Webinars</title>
        <meta
          name="description"
          content="Meet experienced speakers who deliver practical webinars on compliance, healthcare, HR, pharma, finance, IT, and corporate training topics."
        />
      </Helmet>

      <section className="section-top">
        <div className="container">
          <div className="col-lg-10 offset-lg-1 text-center">
            <div
              className="section-top-title wow fadeInRight"
              data-wow-duration="1s"
              data-wow-delay="0.3s"
              data-wow-offset="0"
            >
              <h1>Our Speakers</h1>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li> / Speakers</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="blog" className="blog_area section-padding">
        <div className="container">
          <div className="row">
            {speakers.length > 0 ? (
              speakers.map((item) => (
                <div
                  className="col-lg-3 col-sm-6 col-xs-12 mb-4"
                  key={item.id}
                >
                  <Link
                    to={`/speaker-details/${item.slug_url}`}
                    style={{
                      textDecoration: "none",
                      color: "inherit",
                      display: "block",
                      height: "100%",
                    }}
                  >
                    <div className="single_blog h-100 d-flex flex-column">
                      <img
                        src={
                          item.feature_path
                            ? `${IMAGE_URL}/${item.feature_path.replace(
                                /^\/+/,
                                ""
                              )}`
                            : ""
                        }
                        className="img-fluid w-100"
                        alt={item.feature_img || item.full_name}
                        style={{
                          width: "90%",
                          height: "200px",
                          objectFit: "cover",
                        }}
                      />
					
                      <div className="content_box text-center d-flex flex-column justify-content-between">
                        <h2
                          className="fw-semibold mb-2"
                          style={{
                            fontSize: "18px",
                            lineHeight: "1.3",
                            minHeight: "36px",
                            overflowWrap: "break-word",
                          }}
                        >
                          {item.full_name}
                        </h2>
						
                        {item.testimonial && (
                          <h6 className="text-uppercase text-primary mb-0">
                            {item.testimonial}
                          </h6>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>
              ))
            ) : hasLoaded ? (
              <div className="col-12 text-center">
                <h4>No Speakers Found</h4>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}

export default Speakers;
