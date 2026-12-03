import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DeliveryArea } from '@/types';

interface DeliveryLocationState {
  selectedAreaId: string;
  selectedArea: DeliveryArea | null;
  detailedAddress: string;
  isSelectorOpen: boolean;

  setSelectedArea: (area: DeliveryArea | null) => void;
  setSelectedAreaId: (id: string, areas?: DeliveryArea[]) => void;
  setDetailedAddress: (address: string) => void;
  setSelectorOpen: (open: boolean) => void;
}

export const useDeliveryLocationStore = create<DeliveryLocationState>()(
  persist(
    (set) => ({
      selectedAreaId: '',
      selectedArea: null,
      detailedAddress: '',
      isSelectorOpen: false,

      setSelectedArea: (area) =>
        set({
          selectedArea: area,
          selectedAreaId: area ? area.id : '',
        }),

      setSelectedAreaId: (id, areas) => {
        if (!id) {
          set({ selectedAreaId: '', selectedArea: null });
          return;
        }
        const matched = areas?.find((a) => a.id === id);
        set((state) => ({
          selectedAreaId: id,
          selectedArea: matched || (state.selectedArea?.id === id ? state.selectedArea : null),
        }));
      },

      setDetailedAddress: (address) => set({ detailedAddress: address }),
      setSelectorOpen: (open) => set({ isSelectorOpen: open }),
    }),
    {
      name: 'al-quds-delivery-location',
      partialize: (state) => ({
        selectedAreaId: state.selectedAreaId,
        selectedArea: state.selectedArea,
        detailedAddress: state.detailedAddress,
      }),
    }
  )
);
