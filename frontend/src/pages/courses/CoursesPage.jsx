import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';
import { courseDetailPath } from '../../constants/routes';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const activeLevel = searchParams.get('level') || '';
  const activeMode = searchParams.get('deliveryMode') || '';

  useEffect(() => {
    publicApi.getCourseCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const filters = {};
    if (activeCategory) filters.category = activeCategory;
    if (activeLevel) filters.level = activeLevel;
    if (activeMode) filters.deliveryMode = activeMode;

    publicApi
      .getCourses(filters)
      .then(setCourses)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [activeCategory, activeLevel, activeMode]);

  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  return (
    <div className="page page--courses">
      <header className="page__hero">
        <h1>Courses &amp; Programs</h1>
        <p>Practical, industry-led training designed for Ethiopian professionals.</p>
      </header>

      {/* Filters */}
      <div className="filters" role="group" aria-label="Filter courses">
        <div className="filters__group">
          <label className="filters__label" htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            className="filters__select"
            value={activeCategory}
            onChange={(e) => setFilter('category', e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filters__group">
          <label className="filters__label" htmlFor="filter-level">Level</label>
          <select
            id="filter-level"
            className="filters__select"
            value={activeLevel}
            onChange={(e) => setFilter('level', e.target.value)}
          >
            <option value="">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="filters__group">
          <label className="filters__label" htmlFor="filter-mode">Delivery</label>
          <select
            id="filter-mode"
            className="filters__select"
            value={activeMode}
            onChange={(e) => setFilter('deliveryMode', e.target.value)}
          >
            <option value="">All modes</option>
            <option value="online">Online</option>
            <option value="in-person">In-person</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        {(activeCategory || activeLevel || activeMode) && (
          <Button variant="ghost" size="sm" onClick={() => setSearchParams({})}>
            Clear filters
          </Button>
        )}
      </div>

      {/* Results */}
      {loading && <Spinner label="Loading courses…" />}
      {error && <p className="error-text" role="alert">{error}</p>}

      {!loading && !error && courses.length === 0 && (
        <p className="empty-state">No courses match your filters. Try adjusting them.</p>
      )}

      {!loading && !error && courses.length > 0 && (
        <div className="card-grid">
          {courses.map((course) => (
            <Card key={course.id} className="course-card">
              <span className="course-card__badge">{course.category}</span>
              <h2 className="course-card__title">{course.title}</h2>
              <p className="course-card__meta">
                {course.level} · {course.deliveryMode}
                {course.branch ? ` · ${course.branch.city}` : ''}
                {course.price ? ` · ${course.price.toLocaleString()} ${course.currency}` : ''}
              </p>
              <p className="course-card__desc">{course.description}</p>
              {course.trainer && (
                <p className="course-card__trainer">
                  Trainer: {course.trainer.user?.fullName ?? 'TBA'}
                </p>
              )}
              <Link to={courseDetailPath(course.slug)}>
                <Button variant="primary" size="sm">View details</Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
