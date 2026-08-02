import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';
import { ROUTES } from '../../constants/routes';
import Spinner from '../../components/common/Spinner';
import Button from '../../components/common/Button';

export default function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    publicApi
      .getCourse(slug)
      .then(setCourse)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner label="Loading course…" />;
  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!course) return null;

  const hasReviews = course.reviews && course.reviews.length > 0;
  const avgRating = hasReviews
    ? (course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  return (
    <div className="page page--course-detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to={ROUTES.COURSES}>Courses</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{course.title}</span>
      </nav>

      <header className="course-detail__header">
        <span className="course-card__badge">{course.category}</span>
        <h1 className="course-detail__title">{course.title}</h1>

        <ul className="course-detail__meta" aria-label="Course details">
          <li><strong>Level:</strong> {course.level}</li>
          <li><strong>Delivery:</strong> {course.deliveryMode}</li>
          {course.branch && <li><strong>Location:</strong> {course.branch.city}</li>}
          {course.price && (
            <li>
              <strong>Price:</strong> {Number(course.price).toLocaleString()} {course.currency}
            </li>
          )}
          {course.startDate && (
            <li>
              <strong>Starts:</strong>{' '}
              {new Date(course.startDate).toLocaleDateString('en-ET', { dateStyle: 'medium' })}
            </li>
          )}
          {avgRating && (
            <li>
              <strong>Rating:</strong>{' '}
              <span aria-label={`${avgRating} out of 5`}>
                {'★'.repeat(Math.round(Number(avgRating)))}{'☆'.repeat(5 - Math.round(Number(avgRating)))}
              </span>{' '}
              ({avgRating})
            </li>
          )}
        </ul>

        <Link to={ROUTES.CONTACT}>
          <Button variant="primary">Enquire / Enroll</Button>
        </Link>
      </header>

      <section className="course-detail__body">
        <h2>About this course</h2>
        <p>{course.description}</p>
      </section>

      {course.trainer && (
        <section className="course-detail__trainer">
          <h2>Your trainer</h2>
          <p><strong>{course.trainer.user?.fullName}</strong></p>
          {course.trainer.specialization && <p>{course.trainer.specialization}</p>}
          {course.trainer.bio && <p>{course.trainer.bio}</p>}
          {course.trainer.qualifications && <p><em>{course.trainer.qualifications}</em></p>}
        </section>
      )}

      {hasReviews && (
        <section className="course-detail__reviews">
          <h2>Student reviews</h2>
          <ul className="review-list">
            {course.reviews.map((r) => (
              <li key={r.id} className="review-list__item">
                <span aria-label={`${r.rating} out of 5`}>
                  {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                </span>
                {r.comment && <p>{r.comment}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
