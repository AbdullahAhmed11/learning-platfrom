import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  useGetExamByIdQuery,
  useCreateExamMutation,
  useUpdateExamMutation,
} from '../store/api/examsApi';
import { useGetAllQuestionsQuery } from '../store/api/questionsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllPlansQuery } from '../store/api/plansApi';
import { Plus, Save, X, ArrowLeft, Search, Check, Database } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  type ExamQuestionItem,
  type ExamIndividualQuestion,
  type ExamPartialQuestion,
  type CreateExamRequest,
  type UpdateExamRequest,
  flattenExamQuestions,
} from '../store/api/examsApi';
import type { Question as QuestionBankQuestion } from '../store/api/questionsApi';

type ExamFormQuestionItem = ExamQuestionItem & { id: string };

interface ExamFormData {
  title: string;
  description: string;
  duration: string;
  totalPoints: string;
  questions: ExamFormQuestionItem[];
  educationalMaterialId: string;
  subMaterialId: string;
  planId: string;
  isPaid: boolean;
  price: string;
}

function getItemPoints(q: ExamQuestionItem): number {
  const type = q.type || 'individual';
  if (type === 'individual') return (q as ExamIndividualQuestion).points;
  return (q as ExamPartialQuestion).subQuestions.reduce((s, sq) => s + sq.points, 0);
}

export default function ExamForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: exam, isLoading: isLoadingExam } = useGetExamByIdQuery(id || '', { skip: !id });
  const [createExam, { isLoading: isCreating }] = useCreateExamMutation();
  const [updateExam, { isLoading: isUpdating }] = useUpdateExamMutation();
  
  const [formData, setFormData] = useState<ExamFormData>({
    title: '',
    description: '',
    duration: '',
    totalPoints: '',
    questions: [],
    educationalMaterialId: '',
    subMaterialId: '',
    planId: '',
    isPaid: false,
    price: '',
  });

  // Fetch educational materials, sub materials, and plans
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: plans } = useGetAllPlansQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    formData.educationalMaterialId || '',
    { skip: !formData.educationalMaterialId }
  );

  const [currentQuestion, setCurrentQuestion] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: '',
    correctAnswerReason: '',
  });

  // Question Bank Modal State
  const [showQuestionBank, setShowQuestionBank] = useState(false);
  const [questionBankSearch, setQuestionBankSearch] = useState('');
  const [questionBankCategory, setQuestionBankCategory] = useState('');
  const [questionBankDifficulty, setQuestionBankDifficulty] = useState<'easy' | 'medium' | 'hard' | ''>('');
  const [questionBankMaterialId, setQuestionBankMaterialId] = useState('');
  const [questionBankSubMaterialId, setQuestionBankSubMaterialId] = useState('');
  const [questionBankPage, setQuestionBankPage] = useState(1);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());

  const { data: questionBankSubMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    questionBankMaterialId || '',
    { skip: !showQuestionBank || !questionBankMaterialId }
  );

  const { data: questionBankData, isLoading: isLoadingQuestions } = useGetAllQuestionsQuery(
    showQuestionBank
      ? {
          search: questionBankSearch || undefined,
          category: questionBankCategory || undefined,
          difficulty: questionBankDifficulty || undefined,
          educationalMaterialId: questionBankMaterialId || undefined,
          subMaterialId: questionBankSubMaterialId || undefined,
          page: questionBankPage,
          limit: 10,
        }
      : undefined,
    { skip: !showQuestionBank }
  );

  // Load exam data when editing
  useEffect(() => {
    if (isEditing && exam) {
      setFormData({
        title: exam.title,
        description: exam.description || '',
        duration: exam.duration.toString(),
        totalPoints: exam.totalPoints.toString(),
        questions: exam.questions.map((q, index) => ({
          ...q,
          id: `item-${index}-${q.type || 'individual'}`,
        })) as ExamFormQuestionItem[],
        educationalMaterialId: exam.educationalMaterialId || '',
        subMaterialId: exam.subMaterialId || '',
        planId: exam.planId || '',
        isPaid: exam.isPaid || false,
        price: exam.price?.toString() || '',
      });
    }
  }, [isEditing, exam]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleQuestionChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCurrentQuestion((prev) => ({
      ...prev,
      [name]: name === 'points' ? value : value,
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    setCurrentQuestion((prev) => {
      const newOptions = [...prev.options];
      newOptions[index] = value;
      return { ...prev, options: newOptions };
    });
  };

  const handleAddQuestion = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!currentQuestion.question.trim()) {
      toast.error(t('exams.questionRequired'));
      return;
    }

    if (currentQuestion.options.filter(opt => opt.trim()).length < 2) {
      toast.error(t('exams.minTwoOptions'));
      return;
    }

    if (!currentQuestion.points || parseInt(currentQuestion.points) < 1) {
      toast.error(t('exams.pointsRequired'));
      return;
    }

    const newQuestion: ExamFormQuestionItem = {
      id: Date.now().toString(),
      type: 'individual',
      question: currentQuestion.question,
      options: currentQuestion.options.filter(opt => opt.trim()),
      correctAnswer: currentQuestion.correctAnswer,
      points: parseInt(currentQuestion.points),
      ...(currentQuestion.correctAnswerReason?.trim() && { correctAnswerReason: currentQuestion.correctAnswerReason.trim() }),
    };

    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, newQuestion],
    }));

    // Reset current question
    setCurrentQuestion({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: '',
      correctAnswerReason: '',
    });
  };

  const handleRemoveQuestion = (questionId: string) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== questionId),
    }));
  };

  const handleImportFromQuestionBank = () => {
    setQuestionBankMaterialId(formData.educationalMaterialId || '');
    setQuestionBankSubMaterialId(formData.subMaterialId || '');
    setQuestionBankPage(1);
    setShowQuestionBank(true);
    setSelectedQuestionIds(new Set());
  };

  const handleToggleQuestionSelection = (questionId: string) => {
    setSelectedQuestionIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleAddSelectedQuestions = () => {
    if (!questionBankData) return;

    const questionsToAdd: ExamFormQuestionItem[] = questionBankData.questions
      .filter((q) => selectedQuestionIds.has(q.id))
      .map((q: QuestionBankQuestion): ExamFormQuestionItem => {
        const type = q.type || 'individual';
        if (type === 'partial' && q.passage && q.subQuestions?.length) {
          return {
            id: q.id,
            type: 'partial',
            passage: q.passage,
            subQuestions: q.subQuestions.map(sq => ({
              question: sq.question,
              options: sq.options,
              correctAnswer: sq.correctAnswer,
              points: sq.points,
              ...(sq.correctAnswerReason && { correctAnswerReason: sq.correctAnswerReason }),
            })),
          };
        }
        return {
          id: q.id,
          type: 'individual',
          question: q.question || '',
          options: q.options || [],
          correctAnswer: q.correctAnswer ?? 0,
          points: q.points ?? 10,
          ...(q.correctAnswerReason && { correctAnswerReason: q.correctAnswerReason }),
        };
      });

    const existingIds = new Set(formData.questions.map((q) => q.id));
    const newQuestions = questionsToAdd.filter((q) => !existingIds.has(q.id));

    if (newQuestions.length === 0) {
      toast.error(t('exams.allQuestionsAlreadyAdded'));
      return;
    }

    const currentTotal = formData.questions.reduce((sum, q) => sum + getItemPoints(q), 0);
    const addedTotal = newQuestions.reduce((sum, q) => sum + getItemPoints(q), 0);

    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, ...newQuestions],
      totalPoints: (currentTotal + addedTotal).toString(),
    }));

    setShowQuestionBank(false);
    setSelectedQuestionIds(new Set());
    toast.success(t('exams.questionsImported', { count: newQuestions.length }));
  };

  const calculateTotalPoints = () => {
    return formData.questions.reduce((sum, q) => sum + getItemPoints(q), 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.questions.length === 0) {
      toast.error(t('exams.atLeastOneQuestion'));
      return;
    }

    const totalCalculated = calculateTotalPoints();
    if (totalCalculated !== parseInt(formData.totalPoints)) {
      toast.error(t('exams.pointsMismatch'));
      return;
    }

    // Validate educational material and sub material
    if (!formData.educationalMaterialId) {
      toast.error(t('exams.educationalMaterialRequired'));
      return;
    }
    if (!formData.subMaterialId) {
      toast.error(t('exams.subMaterialRequired'));
      return;
    }

    // Validate price if exam is paid
    if (formData.isPaid) {
      const priceValue = parseFloat(formData.price);
      if (isNaN(priceValue) || priceValue <= 0) {
        toast.error(t('exams.priceRequired'));
        return;
      }
    }

    try {
      const questionsPayload: ExamQuestionItem[] = formData.questions.map((q) => {
        const { id: _id, ...item } = q;
        return item;
      });

      if (isEditing) {
        const updateData: UpdateExamRequest = {
          title: formData.title,
          description: formData.description || undefined,
          duration: parseInt(formData.duration),
          totalPoints: parseInt(formData.totalPoints),
          questions: questionsPayload,
          educationalMaterialId: formData.educationalMaterialId,
          subMaterialId: formData.subMaterialId,
          planId: formData.planId ? formData.planId : null,
          isPaid: formData.isPaid,
          price: formData.isPaid ? parseFloat(formData.price) : undefined,
        };
        await updateExam({ id: id!, data: updateData }).unwrap();
        toast.success(t('exams.examUpdated'));
      } else {
        const createData: CreateExamRequest = {
          title: formData.title,
          description: formData.description || undefined,
          duration: parseInt(formData.duration),
          totalPoints: parseInt(formData.totalPoints),
          questions: questionsPayload,
          educationalMaterialId: formData.educationalMaterialId,
          subMaterialId: formData.subMaterialId,
          planId: formData.planId || undefined,
          isPaid: formData.isPaid,
          price: formData.isPaid ? parseFloat(formData.price) : undefined,
        };
        await createExam(createData).unwrap();
        toast.success(t('exams.examCreated'));
      }

      // Navigate back to exams list
      navigate('/exams');
    } catch (error) {
      console.error(`Failed to ${isEditing ? 'update' : 'create'} exam:`, error);
      toast.error(t(isEditing ? 'exams.failedToUpdate' : 'exams.failedToCreate'));
    }
  };

  if (isLoadingExam) {
    return (
      <div className="p-6">
        <p>{t('exams.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky Header with Create Button */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/exams')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={t('common.back')}
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-2xl font-bold">
                  {isEditing ? t('exams.editExam') : t('exams.addExam')}
                </h1>
                <p className="text-gray-600 text-sm mt-1">{t('exams.subtitle')}</p>
              </div>
            </div>
            <button
              type="submit"
              form="exam-form"
              disabled={formData.questions.length === 0 || isCreating || isUpdating || !formData.title.trim() || !formData.duration || !formData.totalPoints || !formData.educationalMaterialId || !formData.subMaterialId}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
            >
              <Save size={20} />
              {isCreating || isUpdating 
                ? (isCreating ? t('exams.creating') : t('exams.updating'))
                : isEditing 
                  ? t('exams.updateExam') 
                  : t('exams.createExam')}
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Half - Input Fields */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">{t('exams.examDetails')}</h2>
          
          <form id="exam-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                {t('exams.title')} *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('exams.titlePlaceholder')}
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                {t('exams.description')}
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={t('exams.descriptionPlaceholder')}
              />
            </div>

            {/* Educational Material and Sub Material */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="educationalMaterialId" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('exams.educationalMaterial')} *
                </label>
                <select
                  id="educationalMaterialId"
                  name="educationalMaterialId"
                  value={formData.educationalMaterialId}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, educationalMaterialId: e.target.value, subMaterialId: '' }));
                  }}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t('exams.selectEducationalMaterial')}</option>
                  {educationalMaterials?.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.nameEn} / {material.nameAr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="subMaterialId" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('exams.subMaterial')} *
                </label>
                <select
                  id="subMaterialId"
                  name="subMaterialId"
                  value={formData.subMaterialId}
                  onChange={handleInputChange}
                  required
                  disabled={!formData.educationalMaterialId}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">{formData.educationalMaterialId ? t('exams.selectSubMaterial') : t('exams.selectEducationalMaterialFirst')}</option>
                  {subMaterials?.map((subMaterial) => (
                    <option key={subMaterial.id} value={subMaterial.id}>
                      {subMaterial.nameEn} / {subMaterial.nameAr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="planId" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('exams.plan')}
                </label>
                <select
                  id="planId"
                  name="planId"
                  value={formData.planId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">{t('exams.noPlan')}</option>
                  {plans?.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Duration and Total Points */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('exams.duration')} (minutes) *
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label htmlFor="totalPoints" className="block text-sm font-medium text-gray-700 mb-1">
                  {t('exams.totalPoints')} *
                </label>
                <input
                  type="number"
                  id="totalPoints"
                  name="totalPoints"
                  value={formData.totalPoints}
                  onChange={handleInputChange}
                  required
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Exam Type and Price */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('exams.examType')}
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isPaid"
                      checked={!formData.isPaid}
                      onChange={() => {
                        setFormData(prev => ({ ...prev, isPaid: false, price: '' }));
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>{t('exams.free')}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isPaid"
                      checked={formData.isPaid}
                      onChange={() => {
                        setFormData(prev => ({ ...prev, isPaid: true }));
                      }}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>{t('exams.paid')}</span>
                  </label>
                </div>
              </div>
              {formData.isPaid && (
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('exams.price')} *
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required={formData.isPaid}
                    min="0.01"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('exams.pricePlaceholder')}
                  />
                </div>
              )}
            </div>

            {/* Add Question Section */}
            <div className="border-t pt-4 mt-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{t('exams.addQuestion')}</h3>
                <button
                  type="button"
                  onClick={handleImportFromQuestionBank}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm"
                >
                  <Database size={16} />
                  {t('exams.importFromBank')}
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Question Text */}
                <div>
                  <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('exams.question')} *
                  </label>
                  <textarea
                    id="question"
                    name="question"
                    value={currentQuestion.question}
                    onChange={handleQuestionChange}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('exams.questionPlaceholder')}
                  />
                </div>

                {/* Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('exams.options')} *
                  </label>
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center gap-2 mb-2">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={currentQuestion.correctAnswer === index}
                        onChange={() => setCurrentQuestion((prev) => ({ ...prev, correctAnswer: index }))}
                        className="w-4 h-4 text-blue-600"
                      />
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`${t('exams.option')} ${index + 1}`}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>

                {/* Why this is the correct answer */}
                <div>
                  <label htmlFor="correctAnswerReason" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('questions.correctAnswerReason')}
                  </label>
                  <textarea
                    id="correctAnswerReason"
                    name="correctAnswerReason"
                    value={currentQuestion.correctAnswerReason}
                    onChange={handleQuestionChange}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t('questions.correctAnswerReasonPlaceholder')}
                  />
                </div>

                {/* Points */}
                <div>
                  <label htmlFor="points" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('exams.points')} *
                  </label>
                  <input
                    type="number"
                    id="points"
                    name="points"
                    value={currentQuestion.points}
                    onChange={handleQuestionChange}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Add Question Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleAddQuestion(e);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors w-full"
                >
                  <Plus size={18} />
                  {t('exams.addQuestionToList')}
                </button>
              </div>
            </div>

            {/* Questions List */}
            {formData.questions.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <h3 className="text-lg font-semibold mb-4">{t('exams.questionsList')} ({formData.questions.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {formData.questions.map((q, index) => {
                    const type = q.type || 'individual';
                    const label = type === 'individual'
                      ? (q as ExamIndividualQuestion).question
                      : `${(q as ExamPartialQuestion).passage?.substring(0, 40) ?? ''}... (${(q as ExamPartialQuestion).subQuestions?.length ?? 0} ${t('questions.subQuestions')})`;
                    const points = getItemPoints(q);
                    return (
                      <div key={q.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {index + 1}. {label.length > 50 ? `${label.substring(0, 50)}...` : label}
                          </p>
                          <p className="text-xs text-gray-500">
                            {t('exams.points')}: {points}
                            {type === 'individual' && (
                              <> | {t('exams.correctAnswer')}: {(q as ExamIndividualQuestion).options?.[(q as ExamIndividualQuestion).correctAnswer] || 'N/A'}</>
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(q.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title={t('exams.removeQuestion')}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {t('exams.totalPointsCalculated')}: {calculateTotalPoints()} / {formData.totalPoints}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => navigate('/exams')}
                className="px-6 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={formData.questions.length === 0 || isCreating || isUpdating || !formData.title.trim() || !formData.duration || !formData.totalPoints}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
              >
                <Save size={20} />
                {isCreating || isUpdating 
                  ? (isCreating ? t('exams.creating') : t('exams.updating'))
                  : isEditing 
                    ? t('exams.updateExam') 
                    : t('exams.createExam')}
              </button>
            </div>
          </form>
        </div>

        {/* Right Half - Exam Preview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">{t('exams.examPreview')}</h2>
          
          <div className="border-2 border-gray-300 rounded-lg p-6 bg-gray-50 min-h-[600px]">
            {/* Exam Header */}
            <div className="border-b-2 border-gray-400 pb-4 mb-6">
              <h1 className="text-2xl font-bold text-center mb-2">
                {formData.title || t('exams.examTitle')}
              </h1>
              {formData.description && (
                <p className="text-sm text-gray-600 text-center">{formData.description}</p>
              )}
              <div className="flex justify-between items-center mt-4 text-sm">
                <div>
                  <span className="font-medium">{t('exams.duration')}:</span> {formData.duration} {t('exams.minutes')}
                </div>
                <div>
                  <span className="font-medium">{t('exams.totalPoints')}:</span> {formData.totalPoints}
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm font-medium text-blue-900 mb-1">{t('exams.instructions')}:</p>
              <ul className="text-xs text-blue-800 list-disc list-inside space-y-1">
                <li>{t('exams.instruction1')}</li>
                <li>{t('exams.instruction2')}</li>
                <li>{t('exams.instruction3')}</li>
              </ul>
            </div>

            {/* Questions Preview */}
            <div className="space-y-6">
              {formData.questions.length > 0 ? (
                (() => {
                  let questionNumber = 0;
                  return formData.questions.map((q) => {
                    const type = q.type || 'individual';
                    if (type === 'individual') {
                      const ind = q as ExamIndividualQuestion;
                      questionNumber++;
                      return (
                        <div key={q.id} className="border border-gray-300 rounded p-4 bg-white">
                          <div className="flex items-start gap-2 mb-3">
                            <span className="font-bold text-lg">{questionNumber}.</span>
                            <p className="flex-1 font-medium">{ind.question}</p>
                            <span className="text-sm text-gray-500">({ind.points} {t('exams.points')})</span>
                          </div>
                          <div className="ml-6 space-y-2">
                            {ind.options.map((option, optIndex) => (
                              <label key={optIndex} className={`flex items-center gap-2 p-2 rounded ${optIndex === ind.correctAnswer ? 'bg-green-50 border border-green-300' : 'hover:bg-gray-50'}`}>
                                <input type="radio" name={`preview-${q.id}`} value={optIndex} disabled checked={optIndex === ind.correctAnswer} className="w-4 h-4 text-blue-600" />
                                <span className={`text-sm ${optIndex === ind.correctAnswer ? 'font-medium text-green-700' : ''}`}>
                                  {String.fromCharCode(65 + optIndex)}. {option || t('exams.emptyOption')}
                                </span>
                                {optIndex === ind.correctAnswer && <span className="ml-auto text-xs text-green-600 font-medium">✓ {t('exams.correct')}</span>}
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    const part = q as ExamPartialQuestion;
                    return (
                      <div key={q.id} className="border-2 border-amber-200 rounded p-4 bg-amber-50/50">
                        <p className="text-sm font-medium text-amber-800 mb-2">{t('questions.typePartial')}</p>
                        <div className="mb-4 p-3 bg-white rounded border border-amber-200">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{part.passage}</p>
                        </div>
                        {(part.subQuestions || []).map((sq, sIdx) => {
                          questionNumber++;
                          return (
                            <div key={`${q.id}-${sIdx}`} className="border border-gray-300 rounded p-3 bg-white mb-3">
                              <div className="flex items-start gap-2 mb-2">
                                <span className="font-bold">{questionNumber}.</span>
                                <p className="flex-1 text-sm font-medium">{sq.question}</p>
                                <span className="text-xs text-gray-500">({sq.points} {t('exams.points')})</span>
                              </div>
                              <div className="ml-4 space-y-1">
                                {sq.options.map((option, optIndex) => (
                                  <div key={optIndex} className={`text-sm p-1 rounded ${optIndex === sq.correctAnswer ? 'bg-green-50' : ''}`}>
                                    {String.fromCharCode(65 + optIndex)}. {option}
                                    {optIndex === sq.correctAnswer && ' ✓'}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  });
                })()
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-lg mb-2">{t('exams.noQuestionsYet')}</p>
                  <p className="text-sm">{t('exams.addQuestionsToPreview')}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            {formData.questions.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-300 text-center text-sm text-gray-600">
                <p>
                  {t('exams.totalQuestions')}: {flattenExamQuestions(formData.questions).length} | {t('exams.totalPoints')}: {calculateTotalPoints()}
                </p>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Question Bank Modal */}
      {showQuestionBank && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{t('exams.questionBank')}</h2>
                  <p className="text-gray-600 text-sm mt-1">{t('exams.selectQuestionsFromBank')}</p>
                </div>
                <button
                  onClick={() => {
                    setShowQuestionBank(false);
                    setSelectedQuestionIds(new Set());
                  }}
                  className="text-gray-400 hover:text-gray-600 p-2"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-wrap gap-4">
                <div className="min-w-[180px]">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.educationalMaterial')}</label>
                  <select
                    value={questionBankMaterialId}
                    onChange={(e) => {
                      setQuestionBankMaterialId(e.target.value);
                      setQuestionBankSubMaterialId('');
                      setQuestionBankPage(1);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t('questions.allEducationalMaterials')}</option>
                    {(educationalMaterials ?? []).map((em) => (
                      <option key={em.id} value={em.id}>{em.nameAr || em.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div className="min-w-[180px]">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.subMaterial')}</label>
                  <select
                    value={questionBankSubMaterialId}
                    onChange={(e) => {
                      setQuestionBankSubMaterialId(e.target.value);
                      setQuestionBankPage(1);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={!questionBankMaterialId}
                  >
                    <option value="">{questionBankMaterialId ? t('questions.allSubMaterials') : t('questions.selectEducationalMaterialFirst')}</option>
                    {(questionBankSubMaterials ?? []).map((sm) => (
                      <option key={sm.id} value={sm.id}>{sm.nameAr || sm.nameEn}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.search')}</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={questionBankSearch}
                      onChange={(e) => {
                        setQuestionBankSearch(e.target.value);
                        setQuestionBankPage(1);
                      }}
                      placeholder={t('questions.searchPlaceholder')}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="min-w-[150px]">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.category')}</label>
                  <input
                    type="text"
                    value={questionBankCategory}
                    onChange={(e) => {
                      setQuestionBankCategory(e.target.value);
                      setQuestionBankPage(1);
                    }}
                    placeholder={t('questions.categoryPlaceholder')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="min-w-[150px]">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{t('questions.difficulty')}</label>
                  <select
                    value={questionBankDifficulty}
                    onChange={(e) => {
                      setQuestionBankDifficulty(e.target.value as 'easy' | 'medium' | 'hard' | '');
                      setQuestionBankPage(1);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t('questions.allDifficulties')}</option>
                    <option value="easy">{t('questions.easy')}</option>
                    <option value="medium">{t('questions.medium')}</option>
                    <option value="hard">{t('questions.hard')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="flex-1 overflow-y-auto p-4">
              {isLoadingQuestions ? (
                <div className="text-center py-8">
                  <p>{t('questions.loading')}</p>
                </div>
              ) : questionBankData && questionBankData.questions.length > 0 ? (
                <div className="space-y-3">
                  {questionBankData.questions.map((q: QuestionBankQuestion) => {
                    const type = q.type || 'individual';
                    const isAlreadyAdded = formData.questions.some((eq) => eq.id === q.id);
                    const isSelected = selectedQuestionIds.has(q.id);
                    const title = type === 'individual' ? (q.question ?? '') : (q.passage ? `${q.passage.substring(0, 60)}...` : '');
                    const pointsLabel = type === 'individual' ? (q.points ?? 0) : (q.subQuestions?.reduce((s, sq) => s + sq.points, 0) ?? 0);
                    return (
                      <div
                        key={q.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : isAlreadyAdded
                            ? 'border-gray-300 bg-gray-50 opacity-60'
                            : 'border-gray-300 hover:border-blue-300 hover:bg-blue-50'
                        }`}
                        onClick={() => !isAlreadyAdded && handleToggleQuestionSelection(q.id)}
                      >
                        <div className="flex items-start gap-3">
                          {!isAlreadyAdded && (
                            <div className={`mt-1 w-5 h-5 border-2 rounded flex items-center justify-center ${
                              isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-400'
                            }`}>
                              {isSelected && <Check size={14} className="text-white" />}
                            </div>
                          )}
                          {isAlreadyAdded && (
                            <div className="mt-1 w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center bg-gray-200">
                              <X size={12} className="text-gray-500" />
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-gray-900">{title}</p>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className={`px-2 py-0.5 text-xs rounded ${
                                  type === 'individual' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {type === 'individual' ? t('questions.typeIndividual') : t('questions.typePartial')}
                                </span>
                                {type === 'partial' && q.subQuestions?.length && (
                                  <span className="text-xs text-gray-600">{q.subQuestions.length} {t('questions.subQuestions')}</span>
                                )}
                                {q.category && (
                                  <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">{q.category}</span>
                                )}
                                {q.difficulty && (
                                  <span className={`px-2 py-1 text-xs rounded ${
                                    q.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                                    q.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                  }`}>
                                    {t(`questions.${q.difficulty}`)}
                                  </span>
                                )}
                                <span className="text-sm text-gray-600">{pointsLabel} {t('exams.points')}</span>
                              </div>
                            </div>
                            {type === 'individual' && q.options && (
                              <div className="mt-2 space-y-1">
                                {q.options.map((option, optIndex) => (
                                  <div
                                    key={optIndex}
                                    className={`text-sm ${optIndex === q.correctAnswer ? 'text-green-700 font-medium' : 'text-gray-600'}`}
                                  >
                                    {String.fromCharCode(65 + optIndex)}. {option}
                                    {optIndex === q.correctAnswer && <span className="ml-2 text-green-600">✓</span>}
                                  </div>
                                ))}
                              </div>
                            )}
                            {isAlreadyAdded && (
                              <p className="text-xs text-gray-500 mt-2">{t('exams.alreadyAdded')}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>{t('questions.noQuestions')}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {questionBankData && (
                  <>
                    {t('common.showing')} {((questionBankPage - 1) * 10) + 1} {t('common.to')}{' '}
                    {Math.min(questionBankPage * 10, questionBankData.total)} {t('common.of')} {questionBankData.total}{' '}
                    {t('common.results')}
                  </>
                )}
              </div>
              <div className="flex items-center gap-4">
                {questionBankData && questionBankData.totalPages > 1 && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setQuestionBankPage((p) => Math.max(1, p - 1))}
                      disabled={questionBankPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      {t('common.previous')}
                    </button>
                    <button
                      onClick={() => setQuestionBankPage((p) => Math.min(questionBankData.totalPages, p + 1))}
                      disabled={questionBankPage === questionBankData.totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      {t('common.next')}
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowQuestionBank(false);
                      setSelectedQuestionIds(new Set());
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    onClick={handleAddSelectedQuestions}
                    disabled={selectedQuestionIds.size === 0}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={18} />
                    {t('exams.addSelected')} ({selectedQuestionIds.size})
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

