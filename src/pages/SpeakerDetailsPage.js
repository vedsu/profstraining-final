
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";
import axios from "axios";
import { API_URL, WEBSITE, IMAGE_URL } from "../config";

function SpeakerDetailsPage() {
  const { id } = useParams();

  const cacheKey = `${WEBSITE}_speaker_details_${id}`;

  const [speaker, setSpeaker] = useState(() => {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(() => {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (!cached) return true;

      const parsed = JSON.parse(cached);
      return !parsed || typeof parsed !== "object";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    let isMounted = true;

    const currentCacheKey = `${WEBSITE}_speaker_details_${id}`;

    // URL/id change hone par us speaker ka cached data turant dikhayein
    try {
      const cached = sessionStorage.getItem(currentCacheKey);
      const parsed = cached ? JSON.parse(cached) : null;

      if (parsed && typeof parsed === "object") {
        setSpeaker(parsed);
        setLoading(false);
      } else {
        setSpeaker(null);
        setLoading(true);
      }
    } catch {
      setSpeaker(null);
      setLoading(true);
    }

    axios
      .get(`${API_URL}/speaker-details/${id}?Website=${WEBSITE}`)
      .then((res) => {
        if (!isMounted) return;

        console.log("Speaker Details API:", res.data);

        if (res.data?.status && res.data?.data) {
          const speakerData = res.data.data;

          setSpeaker(speakerData);

          try {
            sessionStorage.setItem(
              currentCacheKey,
              JSON.stringify(speakerData)
            );
          } catch (error) {
            console.warn("Speaker details cache could not be saved:", error);
          }
        } else {
          // Invalid response par cached data available ho to use retain karein
          setSpeaker((previous) => {
            if (previous) return previous;
            return null;
          });
        }
      })
      .catch((err) => {
        console.error("Speaker Details API Error:", err);
        // API fail hone par cached speaker details remove nahi hongi
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading && !speaker) {
    return (
      <div className="text-center p-5">
        <h4>Loading speaker details...</h4>
      </div>
    );
  }

  if (!speaker) {
    return (
      <div className="text-center p-5">
        <h4>Speaker not found.</h4>
      </div>
    );
  }

  const imageUrl = speaker.feature_path
    ? `${IMAGE_URL}/${speaker.feature_path.replace(/^\/+/, "")}`
    : null;

  return (
    <>
      <Helmet>
        <title>{speaker.full_name} | Profs Training</title>

        <meta
          name="description"
          content={`Learn from ${speaker.full_name}, an expert speaker at Profs Training.`}
        />
      </Helmet>

      <style>{`
        .author_part.sp-details {
          margin-bottom: 0 !important;
          margin-top: 0 !important;
        }
      `}</style>

      <section className="section-top">
        <div className="container">
          <div className="col-lg-10 offset-lg-1 text-center">
            <div className="section-top-title">
              <h1>{speaker.full_name}</h1>
              <ul>
                <li><a href="/">Home</a></li>
                <li>/ Speakers</li>
                <li>/ {speaker.full_name}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="blog-page section-padding">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="author_part sp-details">
                <div className="single_author">
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={speaker.feature_img || speaker.full_name}
                      style={{
                        maxWidth: "133px",
                        width: "100%",
                        borderRadius: "10px",
                        height: "auto",
                        objectFit: "cover",
                      }}
                    />
                  )}
				
                  <h4>{speaker.full_name}</h4>

                  {speaker.testimonial && (
                    <p>
					
                      <strong>Industry:</strong>{" "}
                      {speaker.testimonial}
					  
                    </p>
                  )}
					
                  <div
                    dangerouslySetInnerHTML={{
                      __html: speaker.description || "",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default SpeakerDetailsPage;
