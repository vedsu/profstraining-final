import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { API_URL, WEBSITE } from "../config";

function Faq() {
	
	const [faqs, setFaqs] = useState([]);

		useEffect(() => {
		  axios
			.get(`${API_URL}/faq-list?Website=${WEBSITE}`)
			.then((res) => {
			  if (res.data?.status && Array.isArray(res.data.data)) {
				setFaqs(res.data.data);
			  }
			})
			.catch((error) => {
			  console.error("FAQ API Error:", error);
			});
		}, []);
  
 return (
 	<>
	
	<Helmet>
        <title>Profs Training FAQ | Webinar Questions Answered Online </title>
        <meta
          name="description"
          content="Find answers about Profs Training webinars, registration, access, speakers, live sessions, on-demand courses, and professional training support."
        />
    </Helmet>
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Frequently Asked Questions</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / FAQ</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
		
	
<style>{`
  .faq_area .accordion-body {
    overflow-wrap: anywhere;
    line-height: 1.7;
    text-align: left;
  }

  .faq_area .accordion-body p {
    margin: 0 0 10px;
  }

  /* Unordered list */
  .faq_area .accordion-body ul {
    display: block !important;
    list-style-type: disc !important;
    list-style-position: outside !important;
    padding-left: 30px !important;
    margin: 10px 0 15px !important;
  }

  /* Ordered list */
  .faq_area .accordion-body ol {
    display: block !important;
    list-style-type: decimal !important;
    list-style-position: outside !important;
    padding-left: 30px !important;
    margin: 10px 0 15px !important;
  }

  /* Individual list items */
  .faq_area .accordion-body ul li,
  .faq_area .accordion-body ol li {
    display: list-item !important;
    padding: 0 !important;
    margin: 0 0 6px !important;
    line-height: 1.7;
  }

  /* Nested lists */
  .faq_area .accordion-body ul ul {
    list-style-type: circle !important;
  }

  .faq_area .accordion-body ol ol {
    list-style-type: lower-alpha !important;
  }

  .faq_area .accordion-body img {
    max-width: 100%;
    height: auto;
  }

  .faq_area .accordion-body table {
    max-width: 100%;
    width: 100%;
    border-collapse: collapse;
  }

  .faq_area .accordion-body table td,
  .faq_area .accordion-body table th {
    padding: 8px;
    border: 1px solid #ddd;
  }
`}</style>

		
<section className="faq_area section-padding">
  <div className="container">
    <div className="row justify-content-center">
      
      {/* FAQ Accordion */}
      <div className="col-lg-8 col-sm-12 col-xs-12">
        <div className="accordion" id="accordionExample">
          
          {faqs.map((item, index) => (
			
            <div className="accordion-item" key={item.id}>
              
              <h2
                className="accordion-header"
                id={`heading${item.id}`}
              >
                <button
                  className={`accordion-button ${
                    index !== 0 ? "collapsed" : ""
                  }`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#collapse${item.id}`}
                  aria-expanded={index === 0}
                  aria-controls={`collapse${item.id}`}
                >
                  {item.ques}
                </button>
				
              </h2>
			
              <div
                id={`collapse${item.id}`}
                className={`accordion-collapse collapse ${
                  index === 0 ? "show" : ""
                }`}
                aria-labelledby={`heading${item.id}`}
                data-bs-parent="#accordionExample"
              >
                <div
                  className="accordion-body"
                  dangerouslySetInnerHTML={{
                    __html: item.answer || "",
                  }}
                />
              </div>
			
            </div>
          ))}

        </div>
      </div>

      {/* FAQ Image */}
      <div className="col-lg-4 col-sm-12 col-xs-12">
        <div className="faq_img">
          <img
            src="/assets/img/faq.jpg"
            alt="Frequently asked questions"
            className="img-fluid"
          />
        </div>
      </div>

    </div>
  </div>
</section>

		
		</>				
		
  );
}

export default Faq;
