import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  FamilyMember,
  GridRecord,
  HOUSE_CATEGORIES,
  HouseCategory,
  HouseholdRecord,
  RoleDefinition,
  SPECIAL_POPULATION_TAGS,
  SpecialPopulationTag,
  canManageGridOrHousehold,
  maskPersonNameDisplay,
  maskPhoneDisplay,
  validatePhone11,
} from '../data/platformData';
import { TransientNotice, useTransientNotice } from './TransientNotice';

interface HouseholdRegistryViewProps {
  role: RoleDefinition;
  households: HouseholdRecord[];
  grids: GridRecord[];
  initialStreet?: string;
  initialCommunity?: string;
  initialGridCode?: string;
  selectedHouseId?: string;
  onSelectHouseId: (id?: string) => void;
  onSaveHousehold: (record: HouseholdRecord, isNew: boolean) => void;
}

export const HouseholdRegistryView: React.FC<HouseholdRegistryViewProps> = ({
  role,
  households,
  grids,
  initialStreet,
  initialCommunity,
  initialGridCode,
  selectedHouseId,
  onSelectHouseId,
  onSaveHousehold,
}) => {
  const [keyword, setKeyword] = useState('');
  const [streetFilter, setStreetFilter] = useState(initialStreet ?? '');
  const [communityFilter, setCommunityFilter] = useState(initialCommunity ?? '');
  const [gridFilter, setGridFilter] = useState(initialGridCode ?? '');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [roomFilter, setRoomFilter] = useState('');
  const [feedback, setFeedback] = useTransientNotice();

  const [formOpen, setFormOpen] = useState(false);
  const [isNewMode, setIsNewMode] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formHouseId, setFormHouseId] = useState('');
  const [formHouseCode, setFormHouseCode] = useState('');
  const [formStreet, setFormStreet] = useState('');
  const [formCommunity, setFormCommunity] = useState('');
  const [formGridCode, setFormGridCode] = useState('');
  const [formNeighborhood, setFormNeighborhood] = useState('');
  const [formBuilding, setFormBuilding] = useState('');
  const [formUnit, setFormUnit] = useState('');
  const [formRoom, setFormRoom] = useState('');
  const [formHouseholderName, setFormHouseholderName] = useState('');
  const [formHouseholderPhone, setFormHouseholderPhone] = useState('');
  const [formHouseCategory, setFormHouseCategory] = useState<HouseCategory>('常住户');
  const [formLandlordContactable, setFormLandlordContactable] = useState<
    '可联' | '不可联'
  >('可联');
  const [formLandlordPhone, setFormLandlordPhone] = useState('');
  const [formMemberCount, setFormMemberCount] = useState('1');
  const [formSpecialTags, setFormSpecialTags] = useState<SpecialPopulationTag[]>([]);
  const [formMembers, setFormMembers] = useState<FamilyMember[]>([]);

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRelation, setNewMemberRelation] = useState('配偶');
  const [newMemberGender, setNewMemberGender] = useState('女');
  const [newMemberPhone, setNewMemberPhone] = useState('');

  useEffect(() => {
    if (initialStreet !== undefined) setStreetFilter(initialStreet);
    if (initialCommunity !== undefined) setCommunityFilter(initialCommunity);
    if (initialGridCode !== undefined) setGridFilter(initialGridCode);
    setNeighborhoodFilter('');
    setBuildingFilter('');
    setUnitFilter('');
    setRoomFilter('');
  }, [initialStreet, initialCommunity, initialGridCode]);

  const scopedHouseholds = useMemo(() => {
    return households.filter((h) => {
      if (role.id === 'district_admin') return true;
      if (role.id === 'street_admin') return h.street === role.streetScope;
      if (role.id === 'community_secretary' || role.id === 'community_deputy') {
        return h.street === role.streetScope && h.community === role.communityScope;
      }
      if (role.id === 'committee_member' || role.id === 'grid_worker') {
        return (
          h.street === role.streetScope &&
          h.community === role.communityScope &&
          Boolean(role.authorizedGridCodes?.includes(h.gridCode))
        );
      }
      return false;
    });
  }, [households, role]);

  const streetOptions = useMemo(() => {
    return Array.from(new Set(scopedHouseholds.map((h) => h.street)));
  }, [scopedHouseholds]);

  const communityOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter((h) => !streetFilter || h.street === streetFilter)
          .map((h) => h.community)
      )
    );
  }, [scopedHouseholds, streetFilter]);

  const gridOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter(
            (h) =>
              (!streetFilter || h.street === streetFilter) &&
              (!communityFilter || h.community === communityFilter)
          )
          .map((h) => h.gridCode)
      )
    );
  }, [scopedHouseholds, streetFilter, communityFilter]);

  const neighborhoodOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter(
            (h) =>
              (!streetFilter || h.street === streetFilter) &&
              (!communityFilter || h.community === communityFilter) &&
              (!gridFilter || h.gridCode === gridFilter)
          )
          .map((h) => h.neighborhood)
      )
    );
  }, [scopedHouseholds, streetFilter, communityFilter, gridFilter]);

  const buildingOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter(
            (h) =>
              (!streetFilter || h.street === streetFilter) &&
              (!communityFilter || h.community === communityFilter) &&
              (!gridFilter || h.gridCode === gridFilter) &&
              (!neighborhoodFilter || h.neighborhood === neighborhoodFilter)
          )
          .map((h) => h.building)
      )
    );
  }, [
    scopedHouseholds,
    streetFilter,
    communityFilter,
    gridFilter,
    neighborhoodFilter,
  ]);

  const unitOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter(
            (h) =>
              (!streetFilter || h.street === streetFilter) &&
              (!communityFilter || h.community === communityFilter) &&
              (!gridFilter || h.gridCode === gridFilter) &&
              (!neighborhoodFilter || h.neighborhood === neighborhoodFilter) &&
              (!buildingFilter || h.building === buildingFilter)
          )
          .map((h) => h.unit)
      )
    );
  }, [
    scopedHouseholds,
    streetFilter,
    communityFilter,
    gridFilter,
    neighborhoodFilter,
    buildingFilter,
  ]);

  const roomOptions = useMemo(() => {
    return Array.from(
      new Set(
        scopedHouseholds
          .filter(
            (h) =>
              (!streetFilter || h.street === streetFilter) &&
              (!communityFilter || h.community === communityFilter) &&
              (!gridFilter || h.gridCode === gridFilter) &&
              (!neighborhoodFilter || h.neighborhood === neighborhoodFilter) &&
              (!buildingFilter || h.building === buildingFilter) &&
              (!unitFilter || h.unit === unitFilter)
          )
          .map((h) => h.room)
      )
    );
  }, [
    scopedHouseholds,
    streetFilter,
    communityFilter,
    gridFilter,
    neighborhoodFilter,
    buildingFilter,
    unitFilter,
  ]);

  const filteredHouseholds = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return scopedHouseholds.filter((h) => {
      if (streetFilter && h.street !== streetFilter) return false;
      if (communityFilter && h.community !== communityFilter) return false;
      if (gridFilter && h.gridCode !== gridFilter) return false;
      if (neighborhoodFilter && h.neighborhood !== neighborhoodFilter) return false;
      if (buildingFilter && h.building !== buildingFilter) return false;
      if (unitFilter && h.unit !== unitFilter) return false;
      if (roomFilter && h.room !== roomFilter) return false;
      if (q) {
        const matchCode = h.houseCode.toLowerCase().includes(q);
        const matchHolder = h.householderName.toLowerCase().includes(q);
        const matchAddress = h.address.toLowerCase().includes(q);
        if (!matchCode && !matchHolder && !matchAddress) return false;
      }
      return true;
    });
  }, [
    scopedHouseholds,
    streetFilter,
    communityFilter,
    gridFilter,
    neighborhoodFilter,
    buildingFilter,
    unitFilter,
    roomFilter,
    keyword,
  ]);

  const selectedHousehold = useMemo(() => {
    if (!selectedHouseId) return undefined;
    return scopedHouseholds.find((h) => h.houseId === selectedHouseId);
  }, [scopedHouseholds, selectedHouseId]);

  const authorizedGridsForForm = useMemo(() => {
    return grids.filter((g) =>
      canManageGridOrHousehold(role, g.street, g.community, g.gridCode)
    );
  }, [grids, role]);

  const canCreateHousehold = authorizedGridsForForm.length > 0;

  const openAddModal = () => {
    const firstGrid =
      authorizedGridsForForm.find((g) => !gridFilter || g.gridCode === gridFilter) ??
      authorizedGridsForForm[0];
    setIsNewMode(true);
    setFormErrors({});
    setFormHouseId('');
    setFormHouseCode('');
    setFormStreet(firstGrid?.street ?? '××街道');
    setFormCommunity(firstGrid?.community ?? '××社区');
    setFormGridCode(firstGrid?.gridCode ?? '××××');
    setFormNeighborhood('');
    setFormBuilding('');
    setFormUnit('');
    setFormRoom('');
    setFormHouseholderName('');
    setFormHouseholderPhone('');
    setFormHouseCategory('常住户');
    setFormLandlordContactable('可联');
    setFormLandlordPhone('');
    setFormMemberCount('1');
    setFormSpecialTags([]);
    setFormMembers([]);
    setNewMemberName('');
    setNewMemberRelation('配偶');
    setNewMemberGender('女');
    setNewMemberPhone('');
    setFormOpen(true);
  };

  const openEditModal = (h: HouseholdRecord) => {
    setIsNewMode(false);
    setFormErrors({});
    setFormHouseId(h.houseId);
    setFormHouseCode(h.houseCode);
    setFormStreet(h.street);
    setFormCommunity(h.community);
    setFormGridCode(h.gridCode);
    setFormNeighborhood(h.neighborhood);
    setFormBuilding(h.building);
    setFormUnit(h.unit);
    setFormRoom(h.room);
    setFormHouseholderName(h.householderName);
    setFormHouseholderPhone(h.householderPhone ?? '');
    setFormHouseCategory(h.houseCategory);
    setFormLandlordContactable(h.landlordContactable ?? '可联');
    setFormLandlordPhone(h.landlordPhone ?? '');
    setFormMemberCount(String(h.memberCount));
    setFormSpecialTags([...h.specialTags]);
    setFormMembers([...h.familyMembers]);
    setNewMemberName('');
    setNewMemberRelation('配偶');
    setNewMemberGender('女');
    setNewMemberPhone('');
    setFormOpen(true);
  };

  const toggleSpecialTag = (tag: SpecialPopulationTag) => {
    setFormSpecialTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddFamilyMember = () => {
    if (!newMemberName.trim()) {
      setFormErrors((prev) => ({ ...prev, newMemberName: '请填写成员姓名' }));
      return;
    }
    const nextMember: FamilyMember = {
      id: `FM-${Date.now()}`,
      name: newMemberName.trim(),
      relation: newMemberRelation,
      gender: newMemberGender,
      phone: newMemberPhone.trim() ? maskPhoneDisplay(newMemberPhone.trim()) : undefined,
    };
    const nextList = [...formMembers, nextMember];
    setFormMembers(nextList);
    setFormMemberCount(String(nextList.length));
    setNewMemberName('');
    setNewMemberPhone('');
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.newMemberName;
      return next;
    });
  };

  const handleRemoveFamilyMember = (memberId: string) => {
    const nextList = formMembers.filter((m) => m.id !== memberId);
    setFormMembers(nextList);
    setFormMemberCount(String(nextList.length));
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!formStreet) errors.street = '请选择所属街道';
    if (!formCommunity) errors.community = '请选择所属社区';
    if (!formGridCode) errors.gridCode = '请选择所属网格';
    if (!formNeighborhood.trim()) errors.neighborhood = '请填写小区名称';
    if (!formBuilding.trim()) errors.building = '请填写楼栋';
    if (!formUnit.trim()) errors.unit = '请填写单元';
    if (!formRoom.trim()) errors.room = '请填写房号';
    if (formHouseCategory !== '空户' && !formHouseholderName.trim()) {
      errors.householderName = '请填写户主姓名';
    }
    if (formHouseholderPhone.trim() && !validatePhone11(formHouseholderPhone)) {
      errors.householderPhone = '请填写 11 位有效手机号码';
    }
    if (formHouseCategory === '出租户' && formLandlordContactable === '可联') {
      if (!formLandlordPhone.trim()) {
        errors.landlordPhone = '请填写房东联系方式';
      } else if (!validatePhone11(formLandlordPhone)) {
        errors.landlordPhone = '请填写 11 位有效手机号码';
      }
    }
    const countNum = Number(formMemberCount);
    if (Number.isNaN(countNum) || countNum < 0) {
      errors.memberCount = '请填写有效人数';
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const assembledAddress = `${formNeighborhood.trim()} ${formBuilding.trim()}${formUnit.trim()}${formRoom.trim()}`;
    const generatedId = isNewMode ? `H-${Date.now()}` : formHouseId;
    const generatedCode =
      formHouseCode.trim() ||
      `${formGridCode}-${String(households.length + 1).padStart(4, '0')}`;

    const finalMembers =
      formMembers.length > 0
        ? formMembers
        : formHouseholderName.trim()
          ? [
              {
                id: `FM-${Date.now()}`,
                name: maskPersonNameDisplay(formHouseholderName.trim()),
                relation: '户主',
                gender: '—',
                phone: formHouseholderPhone.trim()
                  ? maskPhoneDisplay(formHouseholderPhone.trim())
                  : undefined,
              },
            ]
          : [];

    const nextRecord: HouseholdRecord = {
      houseId: generatedId,
      houseCode: generatedCode,
      street: formStreet,
      community: formCommunity,
      gridCode: formGridCode,
      neighborhood: formNeighborhood.trim(),
      building: formBuilding.trim(),
      unit: formUnit.trim(),
      room: formRoom.trim(),
      address: assembledAddress,
      householderName: formHouseholderName.trim()
        ? maskPersonNameDisplay(formHouseholderName.trim())
        : '—',
      householderPhone: formHouseholderPhone.trim()
        ? maskPhoneDisplay(formHouseholderPhone.trim())
        : undefined,
      houseCategory: formHouseCategory,
      landlordContactable:
        formHouseCategory === '出租户' ? formLandlordContactable : undefined,
      landlordPhone:
        formHouseCategory === '出租户' &&
        formLandlordContactable === '可联' &&
        formLandlordPhone.trim()
          ? maskPhoneDisplay(formLandlordPhone.trim())
          : undefined,
      memberCount: countNum,
      specialTags: formSpecialTags,
      familyMembers: finalMembers,
    };

    onSaveHousehold(nextRecord, isNewMode);
    setFormOpen(false);
    onSelectHouseId(nextRecord.houseId);
    setFeedback(
      isNewMode
        ? `已新增住户「${nextRecord.address}」。`
        : `已保存「${nextRecord.address}」的住户信息。`
    );
  };

  if (selectedHousehold) {
    const canEditThisHouse = canManageGridOrHousehold(
      role,
      selectedHousehold.street,
      selectedHousehold.community,
      selectedHousehold.gridCode
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectHouseId(undefined)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回列表</span>
            </button>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {selectedHousehold.address}
              </h2>
              <p className="font-mono text-xs text-slate-500">
                住户编号：{selectedHousehold.houseCode}
              </p>
            </div>
          </div>

          {canEditThisHouse && (
            <button
              type="button"
              onClick={() => openEditModal(selectedHousehold)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>编辑住户</span>
            </button>
          )}
        </div>

        <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">住户信息</h3>
          </div>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">住户编号</dt>
              <dd className="mt-1 font-mono font-medium text-slate-900">
                {selectedHousehold.houseCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">所属街道 / 社区 / 网格</dt>
              <dd className="mt-1 text-slate-900">
                {selectedHousehold.street} · {selectedHousehold.community} ·{' '}
                {selectedHousehold.gridCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">房屋坐落</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {selectedHousehold.address}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">户主</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {maskPersonNameDisplay(selectedHousehold.householderName)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">户类别</dt>
              <dd className="mt-1 text-slate-900">
                {selectedHousehold.houseCategory}
              </dd>
            </div>
            {selectedHousehold.houseCategory === '出租户' && (
              <>
                <div>
                  <dt className="text-xs text-slate-500">房东联系方式是否可联</dt>
                  <dd className="mt-1 text-slate-900">
                    {selectedHousehold.landlordContactable ?? '可联'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">房东联系方式</dt>
                  <dd className="mt-1 font-mono tabular-nums text-slate-900">
                    {selectedHousehold.landlordContactable === '不可联'
                      ? '-'
                      : selectedHousehold.landlordPhone || '-'}
                  </dd>
                </div>
              </>
            )}
            <div>
              <dt className="text-xs text-slate-500">人数</dt>
              <dd className="mt-1 font-mono tabular-nums text-slate-900">
                {selectedHousehold.memberCount}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">重点人群标识</dt>
              <dd className="mt-1 text-slate-900">
                {selectedHousehold.specialTags.length > 0
                  ? selectedHousehold.specialTags.join('、')
                  : '无'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">家庭成员</h3>
          </div>
          {selectedHousehold.familyMembers.length === 0 ? (
            <div className="px-5 py-6 text-xs text-slate-500">暂无家庭成员信息</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">姓名</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">与户主关系</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">性别</th>
                    <th className="whitespace-nowrap px-4 py-2.5 font-medium">联系电话</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedHousehold.familyMembers.map((m) => (
                    <tr key={m.id}>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                        {maskPersonNameDisplay(m.name)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {m.relation}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                        {m.gender}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-600">
                        {m.phone ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {formOpen && renderHouseholdModal()}
      </div>
    );
  }

  function renderHouseholdModal() {
    const formStreetOptions = Array.from(
      new Set(authorizedGridsForForm.map((g) => g.street))
    );
    const formCommunityOptions = Array.from(
      new Set(
        authorizedGridsForForm
          .filter((g) => !formStreet || g.street === formStreet)
          .map((g) => g.community)
      )
    );
    const formGridOptions = authorizedGridsForForm.filter(
      (g) =>
        (!formStreet || g.street === formStreet) &&
        (!formCommunity || g.community === formCommunity)
    );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
        <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-lg border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              {isNewMode ? '新增住户' : '编辑住户'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100"
              aria-label="关闭弹窗"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmitForm} className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  所属街道 <span className="text-red-600">*</span>
                </label>
                <select
                  value={formStreet}
                  onChange={(e) => {
                    const nextStreet = e.target.value;
                    setFormStreet(nextStreet);
                    const nextGrid = authorizedGridsForForm.find(
                      (g) => g.street === nextStreet
                    );
                    setFormCommunity(nextGrid?.community ?? '');
                    setFormGridCode(nextGrid?.gridCode ?? '');
                  }}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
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
                    const nextComm = e.target.value;
                    setFormCommunity(nextComm);
                    const nextGrid = authorizedGridsForForm.find(
                      (g) => g.street === formStreet && g.community === nextComm
                    );
                    setFormGridCode(nextGrid?.gridCode ?? '');
                  }}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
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
                  所属网格 <span className="text-red-600">*</span>
                </label>
                <select
                  value={formGridCode}
                  onChange={(e) => setFormGridCode(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {formGridOptions.map((g) => (
                    <option key={g.gridId} value={g.gridCode}>
                      {g.name}
                    </option>
                  ))}
                </select>
                {formErrors.gridCode && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.gridCode}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  小区 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formNeighborhood}
                  onChange={(e) => setFormNeighborhood(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {formErrors.neighborhood && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.neighborhood}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  楼栋 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formBuilding}
                  onChange={(e) => setFormBuilding(e.target.value)}
                  placeholder="如：1栋"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {formErrors.building && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.building}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  单元 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  placeholder="如：1单元"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {formErrors.unit && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.unit}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  房号 <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={formRoom}
                  onChange={(e) => setFormRoom(e.target.value)}
                  placeholder="如：101室"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {formErrors.room && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.room}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  户主
                </label>
                <input
                  type="text"
                  value={formHouseholderName}
                  onChange={(e) => setFormHouseholderName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-xs"
                />
                {formErrors.householderName && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.householderName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  联系电话
                </label>
                <input
                  type="text"
                  maxLength={11}
                  value={formHouseholderPhone}
                  onChange={(e) => setFormHouseholderPhone(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                />
                {formErrors.householderPhone && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.householderPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  人数
                </label>
                <input
                  type="number"
                  min={0}
                  value={formMemberCount}
                  onChange={(e) => setFormMemberCount(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                />
                {formErrors.memberCount && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.memberCount}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-md border border-slate-200 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  户类别
                </label>
                <div className="mt-2 flex flex-wrap gap-4">
                  {HOUSE_CATEGORIES.map((cat) => (
                    <label key={cat} className="inline-flex items-center gap-1.5 text-xs">
                      <input
                        type="radio"
                        name="houseCategory"
                        checked={formHouseCategory === cat}
                        onChange={() => setFormHouseCategory(cat)}
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {formHouseCategory === '出租户' && (
                <div className="space-y-3 border-t border-slate-100 pt-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      房东联系方式是否可联
                    </label>
                    <div className="mt-2 flex items-center gap-4">
                      {(['可联', '不可联'] as const).map((opt) => (
                        <label
                          key={opt}
                          className="inline-flex items-center gap-1.5 text-xs"
                        >
                          <input
                            type="radio"
                            name="landlordContactable"
                            checked={formLandlordContactable === opt}
                            onChange={() => {
                              setFormLandlordContactable(opt);
                              if (opt === '不可联') {
                                setFormLandlordPhone('');
                                setFormErrors((prev) => {
                                  const next = { ...prev };
                                  delete next.landlordPhone;
                                  return next;
                                });
                              }
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      房东联系方式
                      {formLandlordContactable === '可联' && (
                        <span className="ml-0.5 text-red-600">*</span>
                      )}
                    </label>
                    {formLandlordContactable === '可联' ? (
                      <>
                        <input
                          type="text"
                          maxLength={11}
                          value={formLandlordPhone}
                          onChange={(e) => setFormLandlordPhone(e.target.value)}
                          placeholder="请输入 11 位手机号码"
                          className="mt-1 w-full max-w-xs rounded-md border border-slate-300 px-3 py-2 font-mono text-xs"
                        />
                        {formErrors.landlordPhone && (
                          <p className="mt-1 text-xs text-red-600">
                            {formErrors.landlordPhone}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="mt-1 font-mono text-xs text-slate-500">-</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-md border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  重点人群标识
                </label>
                {formSpecialTags.length === 0 && (
                  <span className="text-xs text-slate-500">当前：无</span>
                )}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SPECIAL_POPULATION_TAGS.map((tag) => (
                  <label
                    key={tag}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-800"
                  >
                    <input
                      type="checkbox"
                      checked={formSpecialTags.includes(tag)}
                      onChange={() => toggleSpecialTag(tag)}
                    />
                    <span>{tag}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-md border border-slate-200 p-4">
              <div className="text-xs font-medium text-slate-700">家庭成员</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="姓名"
                  className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={newMemberRelation}
                  onChange={(e) => setNewMemberRelation(e.target.value)}
                  placeholder="与户主关系"
                  className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <select
                  value={newMemberGender}
                  onChange={(e) => setNewMemberGender(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
                <input
                  type="text"
                  value={newMemberPhone}
                  onChange={(e) => setNewMemberPhone(e.target.value)}
                  placeholder="联系电话"
                  className="rounded-md border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddFamilyMember}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  添加成员
                </button>
              </div>
              {formErrors.newMemberName && (
                <p className="text-xs text-red-600">{formErrors.newMemberName}</p>
              )}

              {formMembers.length > 0 && (
                <div className="divide-y divide-slate-100 rounded border border-slate-200">
                  {formMembers.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between px-3 py-2 text-xs"
                    >
                      <span>
                        {m.name} · {m.relation} · {m.gender}
                        {m.phone ? ` · ${m.phone}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFamilyMember(m.id)}
                        className="text-slate-400 hover:text-red-600"
                        aria-label="删除成员"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700"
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
      {canCreateHousehold && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增住户</span>
          </button>
        </div>
      )}

      <TransientNotice message={feedback} onClose={() => setFeedback(null)} />

      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索住户编号、户主或房屋坐落"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
          {(streetFilter ||
            communityFilter ||
            gridFilter ||
            neighborhoodFilter ||
            buildingFilter ||
            unitFilter ||
            roomFilter ||
            keyword) && (
            <button
              type="button"
              onClick={() => {
                setKeyword('');
                setStreetFilter('');
                setCommunityFilter('');
                setGridFilter('');
                setNeighborhoodFilter('');
                setBuildingFilter('');
                setUnitFilter('');
                setRoomFilter('');
              }}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
            >
              重置筛选
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          <select
            value={streetFilter}
            onChange={(e) => {
              setStreetFilter(e.target.value);
              setCommunityFilter('');
              setGridFilter('');
              setNeighborhoodFilter('');
              setBuildingFilter('');
              setUnitFilter('');
              setRoomFilter('');
            }}
            aria-label="街道"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部街道</option>
            {streetOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={communityFilter}
            onChange={(e) => {
              setCommunityFilter(e.target.value);
              setGridFilter('');
              setNeighborhoodFilter('');
              setBuildingFilter('');
              setUnitFilter('');
              setRoomFilter('');
            }}
            aria-label="社区"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部社区</option>
            {communityOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={gridFilter}
            onChange={(e) => {
              setGridFilter(e.target.value);
              setNeighborhoodFilter('');
              setBuildingFilter('');
              setUnitFilter('');
              setRoomFilter('');
            }}
            aria-label="网格"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部网格</option>
            {gridOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={neighborhoodFilter}
            onChange={(e) => {
              setNeighborhoodFilter(e.target.value);
              setBuildingFilter('');
              setUnitFilter('');
              setRoomFilter('');
            }}
            aria-label="小区"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部小区</option>
            {neighborhoodOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={buildingFilter}
            onChange={(e) => {
              setBuildingFilter(e.target.value);
              setUnitFilter('');
              setRoomFilter('');
            }}
            aria-label="楼栋"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部楼栋</option>
            {buildingOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value);
              setRoomFilter('');
            }}
            aria-label="单元"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部单元</option>
            {unitOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
            aria-label="房号"
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
          >
            <option value="">全部房号</option>
            {roomOptions.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="whitespace-nowrap px-4 py-3 font-medium">住户编号</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">户主</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">房屋坐落</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">户类别</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">人数</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">重点人群标识</th>
                <th className="whitespace-nowrap px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHouseholds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    暂无符合条件的住户数据
                  </td>
                </tr>
              ) : (
                filteredHouseholds.map((h) => (
                  <tr key={h.houseId} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-800">
                      {h.houseCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {maskPersonNameDisplay(h.householderName)}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{h.address}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {h.houseCategory}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono tabular-nums text-slate-700">
                      {h.memberCount}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {h.specialTags.length > 0 ? h.specialTags.join('、') : '无'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectHouseId(h.houseId)}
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

      {formOpen && renderHouseholdModal()}
    </div>
  );
};
