import React from 'react';
import { Modal } from './Modal';
import { Achievements } from './Achievements';
import { Goal } from '../types';

interface AchievementsModalProps {
  onClose: () => void;
  completedGoals: Goal[];
  onDeleteGoal: (id: number) => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ onClose, completedGoals, onDeleteGoal }) => {
  return (
    <Modal onClose={onClose}>
        <Achievements completedGoals={completedGoals} onDeleteGoal={onDeleteGoal} />
    </Modal>
  );
};