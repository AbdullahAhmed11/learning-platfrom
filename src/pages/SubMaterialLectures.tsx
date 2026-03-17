import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetSubMaterialByIdQuery } from '../store/api/subMaterialsApi';
import { useGetLecturesBySubMaterialIdQuery } from '../store/api/lecturesApi';
import { ArrowLeft, Calendar, Clock, Video, FileText, BookOpen, GraduationCap, Play } from 'lucide-react';

export default function SubMaterialLectures() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { subMaterialId } = useParams<{ subMaterialId: string }>();

  const { data: subMaterial, isLoading: isLoadingSubMaterial } = useGetSubMaterialByIdQuery(subMaterialId || '');
  const { data: lectures, isLoading: isLoadingLectures, error } = useGetLecturesBySubMaterialIdQuery(subMaterialId || '');

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  // Check if URL is a YouTube video
  const isYouTubeUrl = (url: string): boolean => {
    return /youtube\.com|youtu\.be/.test(url);
  };

  if (isLoadingSubMaterial || isLoadingLectures) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600">{t('subMaterials.loadingLectures')}</p>
        </div>
      </div>
    );
  }

  if (error || !subMaterial) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">{t('subMaterials.errorLoadingLectures')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/sub-materials')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Back"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {subMaterial.nameEn} / {subMaterial.nameAr}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {t('subMaterials.lectures')} • {lectures?.length || 0} {t('subMaterials.lectureCount', { count: lectures?.length || 0 })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {lectures && lectures.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {lectures.map((lecture) => {
              const youtubeVideoId = lecture.videoLink && isYouTubeUrl(lecture.videoLink) 
                ? getYouTubeVideoId(lecture.videoLink) 
                : null;

              return (
                <div
                  key={lecture.id}
                  className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200"
                >
                  {/* Video Preview Section */}
                  {youtubeVideoId && (
                    <div className="relative w-full aspect-video bg-gray-900">
                      <iframe
                        src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                        title={lecture.name}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {/* Lecture Content */}
                  <div className="p-6">
                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {lecture.name}
                    </h3>

                    {/* Description */}
                    {lecture.description && (
                      <div
                        className="text-sm text-gray-600 mb-4 prose prose-sm max-w-none line-clamp-3"
                        dangerouslySetInnerHTML={{ __html: lecture.description }}
                      />
                    )}

                    {/* Info Grid */}
                    <div className="space-y-3 mb-4">
                      {lecture.educationalStage && (
                        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <GraduationCap size={18} className="text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-gray-500">{t('lectures.educationalStage')}</p>
                            <p className="text-sm font-medium text-gray-900">
                              {lecture.educationalStage.nameEn} / {lecture.educationalStage.nameAr}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                          <Clock size={16} className="text-green-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t('lectures.startAt')}</p>
                            <p className="text-xs font-medium text-gray-900">
                              {new Date(lecture.startAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-600">
                              {new Date(lecture.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg">
                          <Clock size={16} className="text-red-600" />
                          <div>
                            <p className="text-xs text-gray-500">{t('lectures.endAt')}</p>
                            <p className="text-xs font-medium text-gray-900">
                              {new Date(lecture.endAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-600">
                              {new Date(lecture.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Media Links */}
                    {(lecture.videoLink || lecture.attachmentFile) && (
                      <div className="pt-4 border-t border-gray-200">
                        <div className="flex flex-wrap gap-2">
                          {lecture.videoLink && !youtubeVideoId && (
                            <a
                              href={lecture.videoLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                            >
                              <Play size={16} />
                              {t('lectures.watchVideo')}
                            </a>
                          )}
                          {lecture.attachmentFile && (
                            <a
                              href={lecture.attachmentFile}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
                            >
                              <FileText size={16} />
                              {t('lectures.downloadAttachment')}
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <BookOpen size={64} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {t('subMaterials.noLecturesFound')}
            </h3>
            <p className="text-gray-600">
              {t('subMaterials.noLecturesDescription')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

