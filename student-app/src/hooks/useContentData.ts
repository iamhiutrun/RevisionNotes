/**
 * Custom hook for fetching and managing content data
 * Handles both revision content and course subsection data
 */

import { useState, useEffect } from 'react';
import { revisionContentAPI, coursesAPI } from '../services/api';
import { RevisionContent } from '../types';
import {
  findSubsectionInCourse,
  transformSubsectionData,
} from '../utils/courseHelpers';

interface UseContentDataParams {
  id?: string;
  courseId?: string;
  subsectionId?: string;
}

interface UseContentDataReturn {
  content: RevisionContent | null;
  subsection: any | null;
  course: any | null;
  loading: boolean;
  error: string | null;
  expandedUnits: Set<string>;
  expandedSections: Set<string>;
  setExpandedUnits: React.Dispatch<React.SetStateAction<Set<string>>>;
  setExpandedSections: React.Dispatch<React.SetStateAction<Set<string>>>;
}

export function useContentData({
  id,
  courseId,
  subsectionId,
}: UseContentDataParams): UseContentDataReturn {
  const [content, setContent] = useState<RevisionContent | null>(null);
  const [subsection, setSubsection] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedUnits, setExpandedUnits] = useState<Set<string>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (id) {
      fetchContent();
    } else if (courseId && subsectionId) {
      fetchSubsection();
    }
  }, [id, courseId, subsectionId]);

  const fetchContent = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await revisionContentAPI.getById(id);
      setContent(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubsection = async () => {
    if (!courseId || !subsectionId) return;

    try {
      setLoading(true);
      const response = await coursesAPI.getById(courseId);
      const courseData = response.data || response;
      setCourse(courseData);

      const result = findSubsectionInCourse(courseData, subsectionId);

      if (result) {
        const { subsection, parentSection, parentUnit } = result;
        
        // Auto-expand the unit and section containing this subsection
        setExpandedUnits(new Set([parentUnit._id]));
        setExpandedSections(new Set([parentSection._id]));

        // Transform subsection data
        const transformedSubsection = transformSubsectionData(
          subsection,
          parentUnit,
          parentSection
        );
        
        setSubsection(transformedSubsection);
        setError(null);
      } else {
        setError('Subsection not found');
      }
    } catch (err) {
      setError('Failed to load content. Please try again.');
      console.error('Error fetching subsection:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    content,
    subsection,
    course,
    loading,
    error,
    expandedUnits,
    expandedSections,
    setExpandedUnits,
    setExpandedSections,
  };
}
