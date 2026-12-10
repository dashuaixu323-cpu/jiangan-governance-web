import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Edit3,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  CareerHistoryItem,
  GridRecord,
  PersonRecord,
  RoleDefinition,
  canEditPersonArchive,
  canExportPersonArchive,
  canImportPersonArchive,
  maskPhoneDisplay,
  parseIdCardInfo,
  validatePhone11,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface PersonArchiveViewProps {
  role: RoleDefinition;
  persons: PersonRecord[];
  grids: GridRecord[];
  selectedPersonId?: string;
  onSelectPersonId: (id?: string) => void;
  onSavePerson: (person: PersonRecord, isNew: boolean) => void;
  onBatchImportPersons: (imported: PersonRecord[]) => void;
  onOpenGrid: (gridCode: string) => void;
  onOpenPersonAssessment: (person: PersonRecord) => void;
}

type FormTab = '基本信息' | '岗位信息' | '任职履历' | '能力资质';

const POST_CATEGORY_OPTIONS = [
  '社区书记',
  '社区副书记',
  '两委委员',
  '干事（网格员）',
];

const WORK_STATUS_OPTIONS = [
  '在岗',
  '借调',
  '外派',
  '休假',
  '脱产培训',
  '离岗待退',
];

const CAREER_EVENT_OPTIONS = [
  '入职',
  '岗位变动',
  '职务晋升',
  '层级调整',
  '网格调整',
  '跨街道调动',
  '借调',
  '返岗',
  '表彰奖励',
  '处分',
  '培训取证',
  '离职',
  '退休',
];

function downloadCsvFile(filename: string, headers: string[], rows: string[][]) {
  const escapeCell = (val: string) => {
    const safe = val.replace(/"/g, '""');
    return `"${safe}"`;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const PersonArchiveView: React.FC<PersonArchiveViewProps> = ({
  role,
  persons,
  grids,
  selectedPersonId,
  onSelectPersonId,
  onSavePerson,
  onBatchImportPersons,
  onOpenGrid,
  onOpenPersonAssessment,
}) => {
  const [keyword, setKeyword] = useState('');
  const [streetFilter, setStreetFilter] = useState('');
  const [communityFilter, setCommunityFilter] = useState('');
  const [gridFilter, setGridFilter] = useState('');
  const [feedback, setFeedback] = useTransientNotice();

  const [formOpen, setFormOpen] = useState(false);
  const [isNewMode, setIsNewMode] = useState(true);
  const [activeFormTab, setActiveFormTab] = useState<FormTab>('基本信息');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formPersonId, setFormPersonId] = useState('');
  const [formPersonCode, setFormPersonCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formIdCard, setFormIdCard] = useState('');
  const [formGender, setFormGender] = useState('');
  const [formBirthDate, setFormBirthDate] = useState('');
  const [formPolitical, setFormPolitical] = useState('');
  const [formEducation, setFormEducation] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formWorkStartDate, setFormWorkStartDate] = useState('');
  const [formPostCategory, setFormPostCategory] = useState('干事（网格员）');
  const [formCurrentPosition, setFormCurrentPosition] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formCommunity, setFormCommunity] = useState('');
  const [formContactGrid, setFormContactGrid] = useState('');
  const [formTenureStartDate, setFormTenureStartDate] = useState('');
  const [formWorkStatus, setFormWorkStatus] = useState('在岗');

  const [formHistoryList, setFormHistoryList] = useState<CareerHistoryItem[]>([]);
  const [newEventType, setNewEventType] = useState('岗位变动');
  const [newOccurDate, setNewOccurDate] = useState('');
  const [newEffectiveDate, setNewEffectiveDate] = useState('');
  const [newBeforeContent, setNewBeforeContent] = useState('');
  const [newAfterContent, setNewAfterContent] = useState('');
  const [newApprover, setNewApprover] = useState('');
  const [newApproveDate, setNewApproveDate] = useState('');
  const [newAttachment, setNewAttachment] = useState('');

  const [formTrainingHours, setFormTrainingHours] = useState('');
  const [formTrainingProject, setFormTrainingProject] = useState('');
  const [formTrainingOrganizer, setFormTrainingOrganizer] = useState('');
  const [formTrainingPeriod, setFormTrainingPeriod] = useState('');
  const [formAwardName, setFormAwardName] = useState('');

  const [importOpen, setImportOpen] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importReceipt, setImportReceipt] = useState<{
    total: number;
    success: number;
    failed: number;
    skipped: number;
    errors: string[];
  } | null>(null);

  const canEdit = canEditPersonArchive(role.id);
  const canImport = canImportPersonArchive(role.id);
  const canExport = canExportPersonArchive(role.id);

  const scopedPersons = useMemo(() => {
    return persons.filter((p) => {
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return p.street === role.streetScope;
      if (
        role.id === 'community_secretary' ||
        role.id === 'community_deputy' ||
        role.id === 'committee_member'
      ) {
        return p.street === role.streetScope && p.community === role.communityScope;
      }
      if (role.id === 'grid_worker') {
        return p.personId === role.selfPersonId;
      }
      return false;
    });
  }, [persons, role]);

  const streetOptions = useMemo(() => {
    return Array.from(new Set(scopedPersons.map((p) => p.street)));
  }, [scopedPersons]);

  const communityOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedPersons
          .filter((p) => !streetFilter || p.street === streetFilter)
          .map((p) => p.community)
      )
    );
  }, [scopedPersons, streetFilter]);

  const gridOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedPersons
          .filter(
            (p) =>
              (!streetFilter || p.street === streetFilter) &&
              (!communityFilter || p.community === communityFilter) &&
              p.contactGrid &&
              p.contactGrid !== '—'
          )
          .map((p) => p.contactGrid)
      )
    );
  }, [scopedPersons, streetFilter, communityFilter]);

  const filteredPersons = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return scopedPersons.filter((p) => {
      if (streetFilter && p.street !== streetFilter) return false;
      if (communityFilter && p.community !== communityFilter) return false;
      if (gridFilter && p.contactGrid !== gridFilter) return false;
      if (q) {
        const matchName = p.name.toLowerCase().includes(q);
        const matchCode = p.personCode.toLowerCase().includes(q);
        if (!matchName && !matchCode) return false;
      }
      return true;
    });
  }, [scopedPersons, streetFilter, communityFilter, gridFilter, keyword]);

  const selectedPerson = useMemo(() => {
    if (!selectedPersonId) return undefined;
    return scopedPersons.find((p) => p.personId === selectedPersonId);
  }, [scopedPersons, selectedPersonId]);

  const formStreetOptions = useMemo(() => {
    const allowed = grids.filter((g) => {
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return g.street === role.streetScope;
      return g.street === role.streetScope && g.community === role.communityScope;
    });
    return Array.from(new Set(allowed.map((g) => g.street)));
  }, [grids, role]);

  const formCommunityOptions = useMemo(() => {
    const allowed = grids.filter((g) => {
      if (formStreet && g.street !== formStreet) return false;
      if (role.id === 'community_secretary') return g.community === role.communityScope;
      return true;
    });
    return Array.from(new Set(allowed.map((g) => g.community)));
  }, [grids, formStreet, role]);

  const formGridOptions = useMemo(() => {
    return grids
      .filter(
        (g) =>
          (!formStreet || g.street === formStreet) &&
          (!formCommunity || g.community === formCommunity)
      )
      .map((g) => g.gridCode);
  }, [grids, formStreet, formCommunity]);

  const openAddModal = () => {
    const defaultStreet = role.streetScope ?? formStreetOptions[0] ?? '××街道';
    const defaultCommunity =
      role.communityScope ??
      grids.find((g) => g.street === defaultStreet)?.community ??
      '××社区';
    setIsNewMode(true);
    setActiveFormTab('基本信息');
    setFormErrors({});
    setFormPersonId('');
    setFormPersonCode('');
    setFormName('');
    setFormIdCard('');
    setFormGender('');
    setFormBirthDate('');
    setFormPolitical('');
    setFormEducation('');
    setFormPhone('');
    setFormWorkStartDate('');
    setFormPostCategory('干事（网格员）');
    setFormCurrentPosition('社区干事（网格员）');
    setFormStreet(defaultStreet);
    setFormCommunity(defaultCommunity);
    setFormContactGrid('—');
    setFormTenureStartDate('');
    setFormWorkStatus('在岗');
    setFormHistoryList([]);
    setNewEventType('入职');
    setNewOccurDate('');
    setNewEffectiveDate('');
    setNewBeforeContent('无');
    setNewAfterContent('');
    setNewApprover('');
    setNewApproveDate('');
    setNewAttachment('');
    setFormTrainingHours('');
    setFormTrainingProject('');
    setFormTrainingOrganizer('');
    setFormTrainingPeriod('');
    setFormAwardName('');
    setFormOpen(true);
  };

  const openEditModal = (person: PersonRecord) => {
    setIsNewMode(false);
    setActiveFormTab('基本信息');
    setFormErrors({});
    setFormPersonId(person.personId);
    setFormPersonCode(person.personCode);
    setFormName(person.name);
    setFormIdCard(person.idCard ?? '');
    setFormGender(person.gender ?? '');
    setFormBirthDate(person.birthDate ?? '');
    setFormPolitical(person.politicalStatus ?? '');
    setFormEducation(person.education ?? '');
    setFormPhone(person.phone ?? '');
    setFormWorkStartDate(person.workStartDate ?? '');
    setFormPostCategory(person.postCategory);
    setFormCurrentPosition(person.currentPosition);
    setFormStreet(person.street);
    setFormCommunity(person.community);
    setFormContactGrid(person.contactGrid);
    setFormTenureStartDate(person.tenureStartDate);
    setFormWorkStatus(person.workStatus);
    setFormHistoryList([...person.careerHistory]);
    setNewEventType('岗位变动');
    setNewOccurDate('');
    setNewEffectiveDate('');
    setNewBeforeContent('');
    setNewAfterContent('');
    setNewApprover('');
    setNewApproveDate('');
    setNewAttachment('');
    setFormTrainingHours(person.capability?.trainingHours ?? '');
    setFormTrainingProject(person.capability?.trainingProject ?? '');
    setFormTrainingOrganizer(person.capability?.trainingOrganizer ?? '');
    setFormTrainingPeriod(person.capability?.trainingPeriod ?? '');
    setFormAwardName(person.capability?.awardName ?? '');
    setFormOpen(true);
  };

  const handleIdCardChange = (val: string) => {
    setFormIdCard(val);
    const parsed = parseIdCardInfo(val);
    if (parsed.valid) {
      setFormBirthDate(parsed.birthDate ?? '');
      setFormGender(parsed.gender ?? '');
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.idCard;
        return next;
      });
    } else if (val.trim().length >= 18) {
      setFormBirthDate('');
      setFormGender('');
      setFormErrors((prev) => ({
        ...prev,
        idCard: parsed.error ?? '身份证号格式不正确',
      }));
    } else {
      setFormBirthDate('');
      setFormGender('');
    }
  };

  const handleAddHistoryRow = () => {
    const errors: Record<string, string> = {};
    if (!newOccurDate) errors.newOccurDate = '请填写事件发生日期';
    if (!newEffectiveDate) errors.newEffectiveDate = '请填写事件生效日期';
    if (newOccurDate && newEffectiveDate && newEffectiveDate < newOccurDate) {
      errors.newEffectiveDate = '事件生效日期不得早于事件发生日期';
    }
    if (!newAfterContent.trim()) errors.newAfterContent = '请填写变动后内容';
    if (Object.keys(errors).length > 0) {
      setFormErrors((prev) => ({ ...prev, ...errors }));
      return;
    }
    const item: CareerHistoryItem = {
      id: `CH-${Date.now()}`,
      eventType: newEventType,
      occurDate: newOccurDate,
      effectiveDate: newEffectiveDate,
      beforeContent: newBeforeContent.trim() || '无',
      afterContent: newAfterContent.trim(),
      approver: newApprover.trim() || '—',
      approveDate: newApproveDate || newEffectiveDate,
      attachment: newAttachment.trim() || '—',
    };
    setFormHistoryList((prev) => [item, ...prev]);
    setNewOccurDate('');
    setNewEffectiveDate('');
    setNewBeforeContent('');
    setNewAfterContent('');
    setNewApprover('');
    setNewApproveDate('');
    setNewAttachment('');
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.newOccurDate;
      delete next.newEffectiveDate;
      delete next.newAfterContent;
      return next;
    });
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!formName.trim()) {
      errors.name = '请填写姓名';
    }
    if (isNewMode || formIdCard.trim()) {
      const parsed = parseIdCardInfo(formIdCard);
      if (!parsed.valid) {
        errors.idCard = parsed.error ?? '请填写 18 位有效身份证号';
      } else {
        const duplicate = persons.some(
          (p) =>
            p.personId !== formPersonId &&
            p.idCard &&
            p.idCard.toUpperCase() === formIdCard.trim().toUpperCase()
        );
        if (duplicate) {
          errors.idCard = '身份证号已存在';
        }
      }
    }
    if (isNewMode || formPhone.trim()) {
      if (!validatePhone11(formPhone)) {
        errors.phone = '请填写 11 位有效手机号码';
      }
    }
    if (!formStreet) errors.street = '请选择所属街道';
    if (!formCommunity) errors.community = '请选择所属社区';
    if (!formPostCategory) errors.postCategory = '请选择岗位类别';
    if (!formCurrentPosition.trim()) errors.currentPosition = '请填写现任职务';
    if (!formTenureStartDate.trim()) errors.tenureStartDate = '请填写任职时间';

    if (newOccurDate || newEffectiveDate || newAfterContent.trim()) {
      if (!newOccurDate) errors.newOccurDate = '请填写事件发生日期';
      if (!newEffectiveDate) errors.newEffectiveDate = '请填写事件生效日期';
      if (newOccurDate && newEffectiveDate && newEffectiveDate < newOccurDate) {
        errors.newEffectiveDate = '事件生效日期不得早于事件发生日期';
      }
      if (!newAfterContent.trim()) errors.newAfterContent = '请填写变动后内容';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      if (errors.name || errors.idCard || errors.phone) {
        setActiveFormTab('基本信息');
      } else if (
        errors.street ||
        errors.community ||
        errors.postCategory ||
        errors.currentPosition ||
        errors.tenureStartDate
      ) {
        setActiveFormTab('岗位信息');
      } else {
        setActiveFormTab('任职履历');
      }
      return;
    }

    const streetCode = formStreet === '××街道' ? '01' : '02';
    const communityCode =
      formCommunity === '××社区' ? '01' : formCommunity === '××东社区' ? '02' : '01';
    const seq = String(persons.length + 1).padStart(4, '0');
    const generatedCode = isNewMode ? `${streetCode}${communityCode}${seq}` : formPersonCode;
    const generatedId = isNewMode ? `P${Date.now()}` : formPersonId;

    let finalHistory = [...formHistoryList];
    if (newOccurDate && newEffectiveDate && newAfterContent.trim()) {
      finalHistory = [
        {
          id: `CH-${Date.now()}`,
          eventType: newEventType,
          occurDate: newOccurDate,
          effectiveDate: newEffectiveDate,
          beforeContent: newBeforeContent.trim() || '无',
          afterContent: newAfterContent.trim(),
          approver: newApprover.trim() || '—',
          approveDate: newApproveDate || newEffectiveDate,
          attachment: newAttachment.trim() || '—',
        },
        ...finalHistory,
      ];
    }

    const parsedId = formIdCard.trim() ? parseIdCardInfo(formIdCard) : undefined;
    const nextRecord: PersonRecord = {
      personId: generatedId,
      personCode: generatedCode,
      name: formName.trim(),
      idCard: formIdCard.trim() ? formIdCard.trim().toUpperCase() : undefined,
      gender: parsedId?.valid ? parsedId.gender : formGender || undefined,
      birthDate: parsedId?.valid ? parsedId.birthDate : formBirthDate || undefined,
      politicalStatus: formPolitical.trim() || undefined,
      education: formEducation.trim() || undefined,
      phone: formPhone.trim() ? maskPhoneDisplay(formPhone.trim()) : undefined,
      workStartDate: formWorkStartDate.trim() || undefined,
      postCategory: formPostCategory,
      currentPosition: formCurrentPosition.trim(),
      street: formStreet,
      community: formCommunity,
      contactGrid: formContactGrid || '—',
      tenureStartDate: formTenureStartDate.trim(),
      workStatus: formWorkStatus,
      careerHistory: finalHistory,
      capability:
        formTrainingHours ||
        formTrainingProject ||
        formTrainingOrganizer ||
        formTrainingPeriod ||
        formAwardName
          ? {
              trainingHours: formTrainingHours.trim() || undefined,
              trainingProject: formTrainingProject.trim() || undefined,
              trainingOrganizer: formTrainingOrganizer.trim() || undefined,
              trainingPeriod: formTrainingPeriod.trim() || undefined,
              awardName: formAwardName.trim() || undefined,
            }
          : undefined,
    };

    onSavePerson(nextRecord, isNewMode);
    setFormOpen(false);
    onSelectPersonId(nextRecord.personId);
    setFeedback(
      isNewMode
        ? `已新增人员档案「${nextRecord.name}」，自动生成人员编号 ${nextRecord.personCode}。`
        : `已保存「${nextRecord.name}」的人员档案变更。`
    );
  };

  const handleExportSingle = (person: PersonRecord) => {
    downloadCsvFile(
      `社区工作者档案表_${person.name}.csv`,
      [
        '人员编号',
        '姓名',
        '性别',
        '出生年月',
        '政治面貌',
        '学历',
        '联系电话',
        '参加工作时间',
        '岗位类别',
        '现任职务',
        '所属街道',
        '所属社区',
        '联系网格',
        '任职时间',
      ],
      [
        [
          person.personCode,
          person.name,
          person.gender ?? '',
          person.birthDate ?? '',
          person.politicalStatus ?? '',
          person.education ?? '',
          person.phone ?? '',
          person.workStartDate ?? '',
          person.postCategory,
          person.currentPosition,
          person.street,
          person.community,
          person.contactGrid,
          person.tenureStartDate,
        ],
      ]
    );
    setFeedback(`已导出「${person.name}」的《社区工作者档案表》。`);
  };

  const handleDownloadImportTemplate = () => {
    downloadCsvFile(
      '人员档案批量导入模板.csv',
      [
        '姓名',
        '身份证号',
        '手机号码',
        '政治面貌',
        '学历',
        '所属街道',
        '所属社区',
        '联系网格',
        '岗位类别',
        '现任职务',
        '任职时间',
      ],
      [
        [
          '孙××',
          '18位身份证号',
          '11位手机号码',
          '中共党员',
          '本科',
          '××街道',
          '××社区',
          '0102',
          '干事（网格员）',
          '社区干事（网格员）',
          '2025.03',
        ],
      ]
    );
    setFeedback('已下载人员档案导入模板。');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const lines = text
        .replace(/^\uFEFF/, '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length <= 1) {
        setImportReceipt({
          total: 0,
          success: 0,
          failed: 0,
          skipped: 0,
          errors: ['未检测到可导入的数据行，请使用模板填写 CSV 文件后上传。'],
        });
        return;
      }

      const dataLines = lines.slice(1);
      const validPersons: PersonRecord[] = [];
      const rowErrors: string[] = [];
      let skipped = 0;

      dataLines.forEach((line, idx) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const [
          name,
          idCard,
          phone,
          political,
          education,
          street,
          community,
          contactGrid,
          postCategory,
          currentPosition,
          tenureStartDate,
        ] = cols;

        const rowNo = idx + 2;
        if (!name || !idCard || !phone || !street || !community) {
          rowErrors.push(`第 ${rowNo} 行：必填项存在空值`);
          return;
        }
        const parsedId = parseIdCardInfo(idCard);
        if (!parsedId.valid) {
          rowErrors.push(`第 ${rowNo} 行：${parsedId.error}`);
          return;
        }
        if (!validatePhone11(phone)) {
          rowErrors.push(`第 ${rowNo} 行：手机号格式不正确`);
          return;
        }
        const exists = persons.some(
          (p) => p.idCard && p.idCard.toUpperCase() === idCard.toUpperCase()
        );
        if (exists) {
          skipped += 1;
          return;
        }
        const gridExists = grids.some(
          (g) => g.street === street && g.community === community
        );
        if (!gridExists) {
          rowErrors.push(`第 ${rowNo} 行：街道社区名称与台账不一致`);
          return;
        }

        const seq = String(persons.length + validPersons.length + 1).padStart(4, '0');
        validPersons.push({
          personId: `P-IMP-${Date.now()}-${idx}`,
          personCode: `0101${seq}`,
          name,
          idCard: idCard.toUpperCase(),
          gender: parsedId.gender,
          birthDate: parsedId.birthDate,
          politicalStatus: political || undefined,
          education: education || undefined,
          phone: maskPhoneDisplay(phone),
          postCategory: postCategory || '干事（网格员）',
          currentPosition: currentPosition || '社区干事（网格员）',
          street,
          community,
          contactGrid: contactGrid || '—',
          tenureStartDate: tenureStartDate || '2026.01',
          workStatus: '在岗',
          careerHistory: [
            {
              id: `CH-IMP-${Date.now()}-${idx}`,
              eventType: '入职',
              occurDate: '2026-01-01',
              effectiveDate: '2026-01-01',
              beforeContent: '无',
              afterContent: `${street} · ${community} · ${currentPosition || '社区干事（网格员）'}`,
              approver: '批量导入',
              approveDate: '2026-01-01',
              attachment: file.name,
            },
          ],
        });
      });

      if (validPersons.length > 0) {
        onBatchImportPersons(validPersons);
      }
      setImportReceipt({
        total: dataLines.length,
        success: validPersons.length,
        failed: rowErrors.length,
        skipped,
        errors: rowErrors,
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  if (selectedPerson) {
    const basicFields: Array<{ label: string; value?: string }> = [
      { label: '姓名', value: selectedPerson.name },
      { label: '性别', value: selectedPerson.gender },
      { label: '出生年月', value: selectedPerson.birthDate },
      { label: '政治面貌', value: selectedPerson.politicalStatus },
      { label: '学历', value: selectedPerson.education },
      { label: '联系电话', value: selectedPerson.phone },
      { label: '参加工作时间', value: selectedPerson.workStartDate },
    ].filter((item) => Boolean(item.value));

    const hasValidGrid =
      selectedPerson.contactGrid && selectedPerson.contactGrid !== '—';

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectPersonId(undefined)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回列表</span>
            </button>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {selectedPerson.name}
              </h2>
              <p className="font-mono text-xs text-slate-500">
                人员编号：{selectedPerson.personCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <button
                type="button"
                onClick={() => openEditModal(selectedPerson)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>编辑档案</span>
              </button>
            )}
            {canExport && (
              <button
                type="button"
                onClick={() => handleExportSingle(selectedPerson)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>导出单人档案</span>
              </button>
            )}
          </div>
        </div>

        <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">基本信息</h3>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
            {basicFields.map((field) => (
              <div key={field.label}>
                <dt className="text-xs text-slate-500">{field.label}</dt>
                <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">岗位信息</h3>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-5 py-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">岗位类别</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {selectedPerson.postCategory}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">现任职务</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {selectedPerson.currentPosition}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">任职时间</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {selectedPerson.tenureStartDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">所属街道</dt>
              <dd className="mt-1 text-slate-900">{selectedPerson.street}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">所属社区</dt>
              <dd className="mt-1 text-slate-900">{selectedPerson.community}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">联系网格</dt>
              <dd className="mt-1">
                {hasValidGrid ? (
                  <button
                    type="button"
                    onClick={() => onOpenGrid(selectedPerson.contactGrid)}
                    className="font-mono font-medium text-blue-700 underline-offset-2 hover:underline"
                  >
                    {selectedPerson.contactGrid}
                  </button>
                ) : (
                  <span className="text-slate-500">—</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">任职状态</dt>
              <dd className="mt-1 text-slate-900">{selectedPerson.workStatus}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">任职履历</h3>
          </div>
          {selectedPerson.careerHistory.length === 0 ? (
            <div className="px-5 py-6 text-xs text-slate-500">暂无履历记录</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">履历类型</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">事件发生日期</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">事件生效日期</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">变动前内容</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">变动后内容</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">审批人</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">审批日期</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">附件材料</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedPerson.careerHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {item.eventType}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                        {item.occurDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                        {item.effectiveDate}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.beforeContent}</td>
                      <td className="px-4 py-3 text-slate-900">{item.afterContent}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {item.approver}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                        {item.approveDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {item.attachment}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">历年考核</h3>
          <button
            type="button"
            onClick={() => onOpenPersonAssessment(selectedPerson)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-blue-400 hover:text-blue-700"
          >
            <span>查看历年考核</span>
          </button>
        </section>

        {formOpen && renderPersonModal()}
      </div>
    );
  }

  function renderPersonModal() {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
        <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-lg border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              {isNewMode ? '新增人员' : '编辑档案'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="关闭弹窗"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="border-b border-slate-200 px-5 py-2.5">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['基本信息', '岗位信息', '任职履历', '能力资质'] as FormTab[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFormTab(tab)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeFormTab === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto px-5 py-4">
            {activeFormTab === '基本信息' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    姓名 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.name && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    身份证号 {isNewMode && <span className="text-red-600">*</span>}
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={formIdCard}
                    onChange={(e) => handleIdCardChange(e.target.value)}
                    placeholder="18位身份证号"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.idCard && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.idCard}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    性别
                  </label>
                  <input
                    type="text"
                    value={formGender}
                    readOnly
                    placeholder="由身份证号解析"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    出生年月
                  </label>
                  <input
                    type="text"
                    value={formBirthDate}
                    readOnly
                    placeholder="由身份证号解析"
                    className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    联系电话 {isNewMode && <span className="text-red-600">*</span>}
                  </label>
                  <input
                    type="text"
                    maxLength={11}
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="11位手机号码"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.phone && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    政治面貌
                  </label>
                  <input
                    type="text"
                    value={formPolitical}
                    onChange={(e) => setFormPolitical(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    学历
                  </label>
                  <input
                    type="text"
                    value={formEducation}
                    onChange={(e) => setFormEducation(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    参加工作时间
                  </label>
                  <input
                    type="text"
                    value={formWorkStartDate}
                    onChange={(e) => setFormWorkStartDate(e.target.value)}
                    placeholder="YYYY.MM"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {activeFormTab === '岗位信息' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    所属街道 <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formStreet}
                    onChange={(e) => {
                      const nextStreet = e.target.value;
                      setFormStreet(nextStreet);
                      const firstComm =
                        grids.find((g) => g.street === nextStreet)?.community ?? '';
                      setFormCommunity(firstComm);
                      setFormContactGrid('—');
                    }}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {formStreetOptions.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {formErrors.street && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.street}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    所属社区 <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formCommunity}
                    onChange={(e) => {
                      setFormCommunity(e.target.value);
                      setFormContactGrid('—');
                    }}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {formCommunityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {formErrors.community && (
                    <p className="mt-1 text-xs text-red-600">{formErrors.community}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    岗位类别 <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formPostCategory}
                    onChange={(e) => setFormPostCategory(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {POST_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {formErrors.postCategory && (
                    <p className="mt-1 text-xs text-red-600">
                      {formErrors.postCategory}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    现任职务 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formCurrentPosition}
                    onChange={(e) => setFormCurrentPosition(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.currentPosition && (
                    <p className="mt-1 text-xs text-red-600">
                      {formErrors.currentPosition}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    联系网格
                  </label>
                  <select
                    value={formContactGrid}
                    onChange={(e) => setFormContactGrid(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    <option value="—">—</option>
                    {formGridOptions.map((gc) => (
                      <option key={gc} value={gc}>
                        {gc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    任职时间 <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formTenureStartDate}
                    onChange={(e) => setFormTenureStartDate(e.target.value)}
                    placeholder="YYYY.MM"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {formErrors.tenureStartDate && (
                    <p className="mt-1 text-xs text-red-600">
                      {formErrors.tenureStartDate}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    任职状态
                  </label>
                  <select
                    value={formWorkStatus}
                    onChange={(e) => setFormWorkStatus(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {WORK_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {activeFormTab === '任职履历' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      履历类型
                    </label>
                    <select
                      value={newEventType}
                      onChange={(e) => setNewEventType(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    >
                      {CAREER_EVENT_OPTIONS.map((ev) => (
                        <option key={ev} value={ev}>
                          {ev}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      事件发生日期
                    </label>
                    <input
                      type="date"
                      value={newOccurDate}
                      onChange={(e) => setNewOccurDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 font-mono text-xs"
                    />
                    {formErrors.newOccurDate && (
                      <p className="mt-1 text-xs text-red-600">
                        {formErrors.newOccurDate}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      事件生效日期
                    </label>
                    <input
                      type="date"
                      value={newEffectiveDate}
                      onChange={(e) => setNewEffectiveDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 font-mono text-xs"
                    />
                    {formErrors.newEffectiveDate && (
                      <p className="mt-1 text-xs text-red-600">
                        {formErrors.newEffectiveDate}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      变动前内容
                    </label>
                    <input
                      type="text"
                      value={newBeforeContent}
                      onChange={(e) => setNewBeforeContent(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700">
                      变动后内容
                    </label>
                    <input
                      type="text"
                      value={newAfterContent}
                      onChange={(e) => setNewAfterContent(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    {formErrors.newAfterContent && (
                      <p className="mt-1 text-xs text-red-600">
                        {formErrors.newAfterContent}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      审批人
                    </label>
                    <input
                      type="text"
                      value={newApprover}
                      onChange={(e) => setNewApprover(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      审批日期
                    </label>
                    <input
                      type="date"
                      value={newApproveDate}
                      onChange={(e) => setNewApproveDate(e.target.value)}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-end justify-between gap-3">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-700">
                        附件材料
                      </label>
                      <input
                        type="text"
                        value={newAttachment}
                        onChange={(e) => setNewAttachment(e.target.value)}
                        placeholder="PDF/JPG/PNG 文件名"
                        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddHistoryRow}
                      className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      添加履历记录
                    </button>
                  </div>
                </div>

                {formHistoryList.length > 0 && (
                  <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
                    {formHistoryList.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">
                            {h.eventType}
                          </span>
                          <span className="mx-2 text-slate-300">·</span>
                          <span className="font-mono text-slate-500">
                            {h.effectiveDate}
                          </span>
                          <span className="mx-2 text-slate-300">·</span>
                          <span className="text-slate-700">{h.afterContent}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFormHistoryList((prev) =>
                              prev.filter((item) => item.id !== h.id)
                            )
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          删除
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeFormTab === '能力资质' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    年度培训学时
                  </label>
                  <input
                    type="text"
                    value={formTrainingHours}
                    onChange={(e) => setFormTrainingHours(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    培训项目名称
                  </label>
                  <input
                    type="text"
                    value={formTrainingProject}
                    onChange={(e) => setFormTrainingProject(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    培训主办单位
                  </label>
                  <input
                    type="text"
                    value={formTrainingOrganizer}
                    onChange={(e) => setFormTrainingOrganizer(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    培训起止时间
                  </label>
                  <input
                    type="text"
                    value={formTrainingPeriod}
                    onChange={(e) => setFormTrainingPeriod(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700">
                    表彰奖励名称
                  </label>
                  <input
                    type="text"
                    value={formAwardName}
                    onChange={(e) => setFormAwardName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                保存
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {(canEdit || canImport) && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>新增人员</span>
            </button>
          )}
          {canImport && (
            <button
              type="button"
              onClick={() => {
                setImportFileName('');
                setImportReceipt(null);
                setImportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>批量导入</span>
            </button>
          )}
        </div>
      )}

      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索姓名或人员编号"
            className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-blue-600 focus:outline-none"
          />
        </div>

        <select
          value={streetFilter}
          onChange={(e) => {
            setStreetFilter(e.target.value);
            setCommunityFilter('');
            setGridFilter('');
          }}
          aria-label="所属街道"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">全部所属街道</option>
          {streetOptions.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={communityFilter}
          onChange={(e) => {
            setCommunityFilter(e.target.value);
            setGridFilter('');
          }}
          aria-label="所属社区"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">全部所属社区</option>
          {communityOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={gridFilter}
          onChange={(e) => setGridFilter(e.target.value)}
          aria-label="联系网格"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
        >
          <option value="">全部联系网格</option>
          {gridOptions.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 font-medium">人员编号</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">姓名</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">岗位类别</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">现任职务</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">所属街道</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">所属社区</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">联系网格</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">任职时间</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPersons.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    暂无符合条件的人员档案
                  </td>
                </tr>
              ) : (
                filteredPersons.map((p) => (
                  <tr key={p.personId} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-600">
                      {p.personCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {p.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {p.postCategory}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                      {p.currentPosition}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {p.street}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {p.community}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                      {p.contactGrid !== '—' ? (
                        <button
                          type="button"
                          onClick={() => onOpenGrid(p.contactGrid)}
                          className="text-blue-700 underline-offset-2 hover:underline"
                        >
                          {p.contactGrid}
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                      {p.tenureStartDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectPersonId(p.personId)}
                        className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:border-blue-400 hover:bg-blue-50/60"
                      >
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formOpen && renderPersonModal()}

      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">批量导入</h3>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="关闭弹窗"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4 text-xs">
              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="text-slate-700">标准导入模板</span>
                <button
                  type="button"
                  onClick={handleDownloadImportTemplate}
                  className="inline-flex items-center gap-1.5 font-medium text-blue-700 hover:underline"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>下载 Excel 模板</span>
                </button>
              </div>

              <div>
                <label className="block font-medium text-slate-700">选择文件</label>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileImport}
                  className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-50"
                />
                {importFileName && (
                  <p className="mt-1 text-slate-500">已选择：{importFileName}</p>
                )}
              </div>

              {importReceipt && (
                <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3.5">
                  <div className="font-semibold text-slate-900">导入回执</div>
                  <div className="flex flex-wrap gap-4 tabular-nums">
                    <span>总条数：{importReceipt.total}</span>
                    <span className="text-emerald-700">
                      成功：{importReceipt.success}
                    </span>
                    <span className="text-red-600">失败：{importReceipt.failed}</span>
                    <span className="text-slate-600">
                      跳过：{importReceipt.skipped}
                    </span>
                  </div>
                  {importReceipt.errors.length > 0 && (
                    <ul className="list-disc space-y-1 pl-4 text-red-600">
                      {importReceipt.errors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
