import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { pricingConfigApi, type PricingConfigInput } from '@/services/pricing-config.service';

const KEY = ['pricing-config'];

export function usePricingConfig() {
  return useQuery({ queryKey: KEY, queryFn: () => pricingConfigApi.get() });
}

export function useUpdatePricingConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PricingConfigInput) => pricingConfigApi.update(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
