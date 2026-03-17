import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetQuestionByIdQuery,
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
} from '../store/api/questionsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllChaptersQuery } from '../store/api/chaptersApi';
import { Save, X, ArrowLeft, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import type { CreateQuestionRequest, UpdateQuestionRequest, QuestionType, SubQuestion } from '../store/api/questionsApi';

const defaultSubQuestion = (): { question: string; options: string[]; correctAnswer: number; points: string; correctAnswerReason: string } => ({
  question: '',
  options: ['', ''],
  correctAnswer: 0,
  points: '5',
  correctAnswerReason: '',
});

export default function QuestionForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: question, isLoading: isLoadingQuestion } = useGetQuestionByIdQuery(id || '', { skip: !id });
  const [createQuestion, { isLoading: isCreating }] = useCreateQuestionMutation();
  const [updateQuestion, { isLoading: isUpdating }] = useUpdateQuestionMutation();

  const [questionType, setQuestionType] = useState<QuestionType>('individual');
  const [formData, setFormData] = useState({
    question: '',
    options: ['', ''],
    correctAnswer: 0,
    points: '10',
    correctAnswerReason: '',
    category: '',
    difficulty: '' as 'easy' | 'medium' | 'hard' | '',
    educationalMaterialId: '',
    subMaterialId: '',
    chapterId: '',
  });
  const [partialData, setPartialData] = useState({
    passage: '',
    subQuestions: [defaultSubQuestion()],
  });

  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    formData.educationalMaterialId || '',
    { skip: !formData.educationalMaterialId }
  );
  const { data: chapters } = useGetAllChaptersQuery(formData.subMaterialId || undefined, {
    skip: !formData.subMaterialId,
  });

  useEffect(() => {
    if (isEditing && question) {
      const type = question.type || 'individual';
      setQuestionType(type);
      setFormData({
        question: question.question || '',
        options: question.options && question.options.length > 0 ? question.options : ['', ''],
        correctAnswer: question.correctAnswer ?? 0,
        points: (question.points ?? 10).toString(),
        correctAnswerReason: question.correctAnswerReason || '',
        category: question.category || '',
        difficulty: question.difficulty || '',
        educationalMaterialId: question.educationalMaterialId || '',
        subMaterialId: question.subMaterialId || '',
        chapterId: question.chapterId || '',
      });
      if (type === 'partial' && question.passage && question.subQuestions?.length) {
        setPartialData({
          passage: question.passage,
          subQuestions: question.subQuestions.map(sq => ({
            question: sq.question,
            options: sq.options.length > 0 ? sq.options : ['', ''],
            correctAnswer: sq.correctAnswer,
            points: sq.points.toString(),
            correctAnswerReason: sq.correctAnswerReason || '',
          })),
        });
      } else {
        setPartialData({ passage: '', subQuestions: [defaultSubQuestion()] });
      }
    }
  }, [isEditing, question]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (index: number, value: string) => {
    setFormData((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = value;
      return { ...prev, options: newOptions };
    });
  };

  const handleAddOption = () => {
    if (formData.options.length < 10) {
      setFormData((prev) => ({ ...prev, options: [...prev.options, ''] }));
    }
  };

  const handleRemoveOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData((prev) => {
        const newOptions = prev.options.filter((_, i) => i !== index);
        let newCorrectAnswer = prev.correctAnswer;
        if (newCorrectAnswer >= newOptions.length) newCorrectAnswer = newOptions.length - 1;
        return { ...prev, options: newOptions, correctAnswer: newCorrectAnswer };
      });
    }
  };

  const handleSubQuestionChange = (subIndex: number, field: string, value: string | number | string[]) => {
    setPartialData((prev) => {
      const next = [...prev.subQuestions];
      const sq = { ...next[subIndex] };
      if (field === 'question') sq.question = value as string;
      else if (field === 'options') sq.options = value as string[];
      else if (field === 'correctAnswer') sq.correctAnswer = value as number;
      else if (field === 'points') sq.points = String(value);
      else if (field === 'correctAnswerReason') sq.correctAnswerReason = value as string;
      next[subIndex] = sq;
      return { ...prev, subQuestions: next };
    });
  };

  const handleSubQuestionOptionChange = (subIndex: number, optIndex: number, value: string) => {
    setPartialData((prev) => {
      const next = [...prev.subQuestions];
      const opts = [...next[subIndex].options];
      opts[optIndex] = value;
      next[subIndex] = { ...next[subIndex], options: opts };
      return { ...prev, subQuestions: next };
    });
  };

  const handleSubQuestionAddOption = (subIndex: number) => {
    setPartialData((prev) => {
      const next = [...prev.subQuestions];
      const sq = next[subIndex];
      if (sq.options.length >= 10) return prev;
      next[subIndex] = { ...sq, options: [...sq.options, ''] };
      return { ...prev, subQuestions: next };
    });
  };

  const handleSubQuestionRemoveOption = (subIndex: number, optIndex: number) => {
    setPartialData((prev) => {
      const next = [...prev.subQuestions];
      const sq = next[subIndex];
      if (sq.options.length <= 2) return prev;
      const newOptions = sq.options.filter((_, i) => i !== optIndex);
      let newCorrectAnswer = sq.correctAnswer;
      if (newCorrectAnswer >= newOptions.length) newCorrectAnswer = newOptions.length - 1;
      else if (optIndex < newCorrectAnswer) newCorrectAnswer -= 1;
      next[subIndex] = { ...sq, options: newOptions, correctAnswer: newCorrectAnswer };
      return { ...prev, subQuestions: next };
    });
  };

  const addSubQuestion = () => {
    if (partialData.subQuestions.length < 20) {
      setPartialData((prev) => ({ ...prev, subQuestions: [...prev.subQuestions, defaultSubQuestion()] }));
    }
  };

  const removeSubQuestion = (subIndex: number) => {
    if (partialData.subQuestions.length > 1) {
      setPartialData((prev) => ({
        ...prev,
        subQuestions: prev.subQuestions.filter((_, i) => i !== subIndex),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.educationalMaterialId || !formData.subMaterialId) {
      toast.error(t('questions.educationalMaterialRequired'));
      return;
    }
    if (!formData.chapterId) {
      toast.error(t('questions.chapterRequired'));
      return;
    }

    const basePayload = {
      category: formData.category.trim() || undefined,
      difficulty: formData.difficulty || undefined,
      educationalMaterialId: formData.educationalMaterialId,
      subMaterialId: formData.subMaterialId,
      chapterId: formData.chapterId,
    };

    if (questionType === 'individual') {
      const validOptions = formData.options.filter(opt => opt.trim());
      if (!formData.question.trim()) {
        toast.error(t('questions.questionRequired'));
        return;
      }
      if (validOptions.length < 2) {
        toast.error(t('questions.minTwoOptions'));
        return;
      }
      if (formData.correctAnswer < 0 || formData.correctAnswer >= validOptions.length) {
        toast.error(t('questions.invalidCorrectAnswer'));
        return;
      }
      const points = parseInt(formData.points, 10);
      if (isNaN(points) || points < 1 || points > 100) {
        toast.error(t('questions.invalidPoints'));
        return;
      }

      const questionData: CreateQuestionRequest | UpdateQuestionRequest = {
        type: 'individual',
        question: formData.question.trim(),
        options: validOptions.map(opt => opt.trim()),
        correctAnswer: formData.correctAnswer,
        points,
        ...(formData.correctAnswerReason?.trim() && { correctAnswerReason: formData.correctAnswerReason.trim() }),
        ...basePayload,
      };

      try {
        if (isEditing) {
          await updateQuestion({ id: id!, data: questionData }).unwrap();
        } else {
          await createQuestion(questionData as CreateQuestionRequest).unwrap();
        }
        navigate('/questions');
      } catch (err: unknown) {
        const e = err as { data?: { error?: { message?: string } } };
        toast.error(e?.data?.error?.message || t('questions.failedToSave'));
      }
      return;
    }

    if (!partialData.passage.trim()) {
      toast.error(t('questions.passageRequired'));
      return;
    }
    const subQuestions: SubQuestion[] = [];
    for (let i = 0; i < partialData.subQuestions.length; i++) {
      const sq = partialData.subQuestions[i];
      const validOpts = sq.options.filter(opt => opt.trim());
      if (!sq.question.trim()) {
        toast.error(t('questions.subQuestionRequired', { num: i + 1 }));
        return;
      }
      if (validOpts.length < 2) {
        toast.error(t('questions.minTwoOptions'));
        return;
      }
      const pts = parseInt(sq.points, 10);
      if (isNaN(pts) || pts < 1 || pts > 100) {
        toast.error(t('questions.invalidPoints'));
        return;
      }
      subQuestions.push({
        question: sq.question.trim(),
        options: validOpts.map(opt => opt.trim()),
        correctAnswer: sq.correctAnswer,
        points: pts,
        ...(sq.correctAnswerReason?.trim() && { correctAnswerReason: sq.correctAnswerReason.trim() }),
      });
    }

    const questionData: CreateQuestionRequest | UpdateQuestionRequest = {
      type: 'partial',
      passage: partialData.passage.trim(),
      subQuestions,
      ...basePayload,
    };

    try {
      if (isEditing) {
        await updateQuestion({ id: id!, data: questionData }).unwrap();
      } else {
        await createQuestion(questionData as CreateQuestionRequest).unwrap();
      }
      navigate('/questions');
    } catch (err: unknown) {
      const e = err as { data?: { error?: { message?: string } } };
      toast.error(e?.data?.error?.message || t('questions.failedToSave'));
    }
  };

  if (isLoadingQuestion) {
    return (
      <div className="p-6">
        <p>{t('questions.loading')}</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/questions')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={20} />
          {t('common.back')}
        </button>
        <h1 className="text-3xl font-bold">
          {isEditing ? t('questions.editQuestion') : t('questions.addQuestion')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-4xl">
        {/* Type: Individual vs Partial */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.questionType')}</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="questionType"
                checked={questionType === 'individual'}
                onChange={() => setQuestionType('individual')}
                className="w-4 h-4 text-blue-600"
              />
              <span>{t('questions.typeIndividual')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="questionType"
                checked={questionType === 'partial'}
                onChange={() => setQuestionType('partial')}
                className="w-4 h-4 text-blue-600"
              />
              <span>{t('questions.typePartial')}</span>
            </label>
          </div>
        </div>

        {questionType === 'individual' ? (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.question')} *</label>
              <textarea
                name="question"
                value={formData.question}
                onChange={handleInputChange}
                rows={4}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('questions.questionPlaceholder')}
              />
            </div>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">{t('questions.options')} *</label>
                {formData.options.length < 10 && (
                  <button type="button" onClick={handleAddOption} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                    <Plus size={16} />
                    {t('questions.addOption')}
                  </button>
                )}
              </div>
              {formData.options.map((option, index) => (
                <div key={index} className="mb-3 flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={formData.correctAnswer === index}
                    onChange={() => setFormData(prev => ({ ...prev, correctAnswer: index }))}
                    className="w-4 h-4 text-blue-600"
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`${t('questions.option')} ${index + 1}`}
                    required
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {formData.options.length > 2 && (
                    <button type="button" onClick={() => handleRemoveOption(index)} className="text-red-600 hover:text-red-700 p-2">
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
              <p className="text-xs text-gray-500 mt-2">{t('questions.selectCorrectAnswer')}</p>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.correctAnswerReason')}</label>
              <textarea
                value={formData.correctAnswerReason}
                onChange={(e) => setFormData(prev => ({ ...prev, correctAnswerReason: e.target.value }))}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('questions.correctAnswerReasonPlaceholder')}
              />
              <p className="text-xs text-gray-500 mt-1">{t('questions.correctAnswerReasonHelp')}</p>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.points')} *</label>
              <input
                type="number"
                name="points"
                value={formData.points}
                onChange={handleInputChange}
                min={1}
                max={100}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </>
        ) : (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.passage')} *</label>
              <textarea
                value={partialData.passage}
                onChange={(e) => setPartialData(prev => ({ ...prev, passage: e.target.value }))}
                rows={6}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('questions.passagePlaceholder')}
              />
            </div>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">{t('questions.subQuestions')}</label>
                {partialData.subQuestions.length < 20 && (
                  <button type="button" onClick={addSubQuestion} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                    <Plus size={16} />
                    {t('questions.addSubQuestion')}
                  </button>
                )}
              </div>
              {partialData.subQuestions.map((sq, subIndex) => (
                <div key={subIndex} className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{t('questions.subQuestion')} {subIndex + 1}</span>
                    {partialData.subQuestions.length > 1 && (
                      <button type="button" onClick={() => removeSubQuestion(subIndex)} className="text-red-600 hover:text-red-700 p-1">
                        <X size={18} />
                      </button>
                    )}
                  </div>
                  <div className="mb-3">
                    <input
                      type="text"
                      value={sq.question}
                      onChange={(e) => handleSubQuestionChange(subIndex, 'question', e.target.value)}
                      placeholder={t('questions.questionPlaceholder')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-medium text-gray-600">{t('questions.options')}</label>
                      {sq.options.length < 10 && (
                        <button
                          type="button"
                          onClick={() => handleSubQuestionAddOption(subIndex)}
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
                        >
                          <Plus size={14} />
                          {t('questions.addOption')}
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {sq.options.map((opt, optIndex) => (
                        <div key={optIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`sub-${subIndex}-correct`}
                            checked={sq.correctAnswer === optIndex}
                            onChange={() => handleSubQuestionChange(subIndex, 'correctAnswer', optIndex)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => handleSubQuestionOptionChange(subIndex, optIndex, e.target.value)}
                            placeholder={`${t('questions.option')} ${optIndex + 1}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          {sq.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleSubQuestionRemoveOption(subIndex, optIndex)}
                              className="text-red-600 hover:text-red-700 p-1.5"
                              title={t('common.delete')}
                            >
                              <X size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.correctAnswerReason')}</label>
                    <textarea
                      value={sq.correctAnswerReason}
                      onChange={(e) => handleSubQuestionChange(subIndex, 'correctAnswerReason', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                      placeholder={t('questions.correctAnswerReasonPlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600">{t('questions.points')}</label>
                    <input
                      type="number"
                      value={sq.points}
                      onChange={(e) => handleSubQuestionChange(subIndex, 'points', e.target.value)}
                      min={1}
                      max={100}
                      className="ml-2 w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Category & Difficulty (shared) */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.category')}</label>
            <input
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t('questions.categoryPlaceholder')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.difficulty')}</label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('questions.selectDifficulty')}</option>
              <option value="easy">{t('questions.easy')}</option>
              <option value="medium">{t('questions.medium')}</option>
              <option value="hard">{t('questions.hard')}</option>
            </select>
          </div>
        </div>

        {/* Educational Material, Sub Material and Chapter */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.educationalMaterial')} *</label>
            <select
              name="educationalMaterialId"
              value={formData.educationalMaterialId}
              onChange={(e) => setFormData(prev => ({ ...prev, educationalMaterialId: e.target.value, subMaterialId: '', chapterId: '' }))}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('questions.selectEducationalMaterial')}</option>
              {educationalMaterials?.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.nameEn} / {material.nameAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.subMaterial')} *</label>
            <select
              name="subMaterialId"
              value={formData.subMaterialId}
              onChange={(e) => setFormData((prev) => ({ ...prev, subMaterialId: e.target.value, chapterId: '' }))}
              required
              disabled={!formData.educationalMaterialId}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">{formData.educationalMaterialId ? t('questions.selectSubMaterial') : t('questions.selectEducationalMaterialFirst')}</option>
              {subMaterials?.map((subMaterial) => (
                <option key={subMaterial.id} value={subMaterial.id}>
                  {subMaterial.nameEn} / {subMaterial.nameAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('questions.chapter')} *</label>
            <select
              name="chapterId"
              value={formData.chapterId}
              onChange={handleInputChange}
              required
              disabled={!formData.subMaterialId}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">{formData.subMaterialId ? t('questions.selectChapter') : t('questions.selectSubMaterialFirst')}</option>
              {chapters?.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.nameEn} / {ch.nameAr}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => navigate('/questions')} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isCreating || isUpdating}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={18} />
            {isCreating || isUpdating ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
