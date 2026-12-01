import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API_URL, WEBSITE } from "../config";

function OndemansWebinars() {
	
	const [webinars, setWebinars] = useState([]);
	const [loading, setLoading] = useState(true);
  
  
  useEffect(() => {
	  getOnDemandWebinars();
	}, []);

const getOnDemandWebinars = async () => {
  try {
    setLoading(true);

    const response = await axios.get(
      `${API_URL}/recorded-webinar-list?Website=${WEBSITE}`
    );

    console.log("Recorded Webinar API Response:", response.data);

    const data = Array.isArray(response.data?.data)
      ? response.data.data
      : [];

    const onDemandWebinars = data.filter(
      (item) =>
        item.type?.toLowerCase() === "recorded" &&
        Number(item.status) === 1 &&
        Number(item.hide_webinar) === 1
    );

    console.log("Filtered Recorded Webinars:", onDemandWebinars);

    setWebinars(onDemandWebinars);
  } catch (error) {
    console.error(
      "Recorded Webinar API Error:",
      error.response?.data || error.message
    );
    setWebinars([]);
  } finally {
    setLoading(false);
  }
};

  return (
    <>		
				
		<section className="section-top">
			<div className="container">
				<div className="col-lg-10 offset-lg-1 text-center">
					<div className="section-top-title wow fadeInRight" data-wow-duration="1s" data-wow-delay="0.3s" data-wow-offset="0">
						<h1>Recorded Webinars</h1>
						<ul>
							<li><a href="/">Home</a></li>
							<li> / Browse Courses / Recorded Webinars</li>
						</ul>
					</div>
				</div>
			</div>
		</section>	
		
		
			<style>{`


.webinar-card{
    background:#fff;
    border:1px solid #e5e5e5;
    border-radius:20px;
    padding:22px;
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:25px;
    margin-bottom:25px;
}



.webinar-date{
    width:120px;
    min-width:120px;
    text-align:center;
    background:#f2f4ff;
    border-radius:14px;
    padding:15px;
}

.webinar-date .month{
    display:block;
    color:#6765f2;
    font-size:18px;
    font-weight:700;
    margin-bottom:5px;
}

.webinar-date h3{
    color:#f26b65;
    font-size:40px;
    font-weight:500;
    margin:0;
}



.webinar-content{
    flex:1;
}

.webinar-badge{
    background:#f8dfe3;
    color:#6765f2;
    padding:8px 14px;
    border-radius:6px;
    font-size:14px;
    font-weight:600;
    display:inline-block;
    margin-bottom:15px;
}

.webinar-content h3{
    color:#143d8d;
    font-size:20px;
    font-weight:600;
    line-height:1.4;
    margin-bottom:15px;
}

.webinar-meta{
    display:flex;
    gap:20px;
    flex-wrap:wrap;
}

.webinar-meta span{
    color:#444;
    font-size:18px;
}

.webinar-meta i{
    color:#f26b65;
    margin-right:6px;
}



.webinar-action{
    width:220px;
    text-align:center;
    border-left:1px solid #e5e5e5;
    padding-left:20px;
}



.days-left{
    display:inline-flex;
    align-items:center;
    gap:10px;
    border:3px solid #6765f2;
    border-radius:40px;
    padding:10px 22px;
    color:#111;
    font-weight:700;
    font-size:18px;
    margin-bottom:18px;
}

.triangle{
    width:0;
    height:0;
    border-top:10px solid transparent;
    border-bottom:10px solid transparent;
    border-right:18px solid #f26b65;
}



.details-btn{
    display:block;
    background:#525fe1;
    color:#fff;
    text-decoration:none;
    padding:14px;
    border-radius:6px;
    font-weight:700;
}

.details-btn:hover{
    color:#fff;
}



@media(max-width:991px){

    .webinar-card{
        flex-direction:column;
        align-items:flex-start;
    }

    .webinar-action{
        width:100%;
        border-left:none;
        border-top:1px solid #eee;
        padding-left:0;
        padding-top:20px;
        text-align:left;
    }

    .webinar-content h3{
        font-size:22px;
    }

    .custom-tabs{
        flex-direction:column;
    }
}

.webinar-metatop{
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #333;
    font-size: 15px;
}

.webinar-infot{
    display: inline-flex;
    align-items: center;
    gap: 18px;
    margin-left: 15px;
    flex-wrap: wrap;
}

.webinar-metatop{
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 16px;
    color: #333;
}

.webinar-metatop i{
    color: #f26b65;
}
.webinar-top{
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 15px;
    flex-wrap: wrap;
}



.certificate-badge {
    display: inline-block;
    padding: 5px;
    border: 2.5px solid #525FE1;
    border-radius: 6px;
    color: #143D8D !important;
    background-color: #F2F4FF;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.4;
}

`}</style>

<section className="home_course section-padding py-5">

    <div className="container">

		<div className="row">

  {loading ? (

    <div className="col-12 text-center py-5">
      <h4>Loading On-Demand Webinars...</h4>
    </div>

  ) : webinars.length > 0 ? (

    webinars.map((item) => {

        const [year, monthNo, day] = item.date.split("-");

const months = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

const month = months[parseInt(monthNo, 10) - 1];

      return (

        <div className="col-12" key={item.id}>

          <div className="webinar-card">

            <div className="webinar-date">
              <span className="month">{month}</span>
              <h3>{day}</h3>
		  <strong>{year}</strong>
            </div>

            <div className="webinar-content">

              <span className="webinar-badge">
                <i className="fa fa-play-circle"></i>
                {" "}Recorded Webinar
              </span>


					
								 <div className="webinar-infot">
        <span className="webinar-metatop">
            <i className="fa fa-clock-o"></i>
						{`${String(item.time || "0").padStart(2, "0")}:${String(
								  item.minute ?? 0
								).padStart(2, "0")} ${String(item.ampm || "").toUpperCase()}`}{" "}
								{item.timezone || "ET"}
        </span>

        <span className="webinar-metatop">
            <i className="fa fa-hourglass-half"></i>
            {item.length} mins
        </span>
    </div>

              <h3>{item.conference_name}</h3>

              <div className="webinar-meta">

                <span>
                  <i className="fa fa-building"></i>
                  {item.category_name}
                </span>
				
				 <span><i class="fa fa-user"></i>{item.speaker_name}</span>
  
					{Array.isArray(item.ceu_provider_names) &&
					  item.ceu_provider_names.length > 0 && (
						<span className="certificate-badge ms-3">
						  {item.ceu_provider_names.join(", ")} Approved
						</span>
				  )}
                
              </div>

            </div>

            <div className="webinar-action">

              <Link
                to={`/WebinarDetails/${item.conference_url}`}
                className="details-btn"
              >
                View Details
              </Link>

            </div>

          </div>

        </div>

      );
    })

  ) : (

    <div className="col-12 text-center py-5">
      <h4>No On-Demand Webinars Found</h4>
    </div>

  )}

</div>
	
    </div>

</section>

		
    </>
  );
}

export default OndemansWebinars;
