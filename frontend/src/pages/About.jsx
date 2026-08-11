import { useEffect, useState } from 'react';
import { publicApi } from '../services/publicApi';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import {
  Icon,
  faEarthAfrica,
  faDraftingCompass,
  faHandshake,
} from '../components/common/Icon';

export default function About() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi.getTeam().then(setTeam).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page page--about">
      <header className="page__hero">
        <h1>About gCODE-Hub</h1>
        <p>
          We are a technology training and services company based in Ethiopia, committed to
          building the next generation of African software professionals.
        </p>
      </header>

      <section className="section">
        <h2 className="section__title">Our mission</h2>
        <p>
          gCODE-Hub was founded with one goal: to make world-class technology education and
          services accessible to Ethiopian organisations and individuals. We train practitioners,
          build software, and consult on strategy — always with a focus on sustainable local impact.
        </p>
      </section>

      <section className="section">
        <h2 className="section__title">Our values</h2>
        <div className="card-grid card-grid--three">
          {[
            { icon: faEarthAfrica, title: 'Local impact', desc: 'Every project and course is designed with the Ethiopian context in mind.' },
            { icon: faDraftingCompass, title: 'Excellence', desc: 'We hold ourselves to international standards in everything we deliver.' },
            { icon: faHandshake, title: 'Partnership', desc: 'We work alongside our clients and students, not just for them.' },
          ].map((v) => (
            <Card key={v.title} className="offer-card">
              <span className="offer-card__icon" aria-hidden="true">
                <Icon icon={v.icon} />
              </span>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Meet the team</h2>

        {loading ? (
          <Spinner label="Loading team…" />
        ) : (
          <div className="card-grid">
            {team.map((member) => (
              <Card key={member.id} className="team-card">
                {member.photoUrl ? (
                  <img
                    src={member.photoUrl}
                    alt={member.name}
                    className="team-card__photo"
                  />
                ) : (
                  <div className="team-card__avatar" aria-hidden="true">
                    {member.name.charAt(0)}
                  </div>
                )}
                <h3 className="team-card__name">{member.name}</h3>
                {member.role && <p className="team-card__role">{member.role}</p>}
                {member.expertiseArea && (
                  <p className="team-card__expertise">{member.expertiseArea}</p>
                )}
                {member.bio && <p className="team-card__bio">{member.bio}</p>}
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
